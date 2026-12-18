import 'dotenv/config';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL?.trim();
const SUPABASE_ANON_KEY = (
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY
)?.trim();
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

const EMAIL_USER = process.env.EMAIL_USER?.trim();
const EMAIL_PASS = process.env.EMAIL_PASS?.replace(/\s+/g, '');
const EMAIL_FROM =
  process.env.EMAIL_FROM?.trim() || (EMAIL_USER ? `Tesseract 2.0 <${EMAIL_USER}>` : '');
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || process.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

// Fallback in-memory OTP store for local single-process dev when SUPABASE_SERVICE_ROLE_KEY is unset
const memoryOtpStore = new Map();
const OTP_SECRET = SUPABASE_SERVICE_ROLE_KEY || EMAIL_PASS || 'tesseract-local-otp-secret';

const HAS_VALID_ADMIN_KEY = Boolean(
  SUPABASE_SERVICE_ROLE_KEY && !SUPABASE_SERVICE_ROLE_KEY.startsWith('sb_publishable_')
);

const adminClient =
  SUPABASE_URL && HAS_VALID_ADMIN_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

function createUserClient(authHeader) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function generateThreeDigitOtp() {
  return String(crypto.randomInt(100, 1000));
}

function getTransporter() {
  if (!EMAIL_USER || !EMAIL_PASS) return null;
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });
}

async function sendMail({ to, subject, html }) {
  const transporter = getTransporter();
  if (!transporter) {
    throw new Error('Server EMAIL_USER / EMAIL_PASS not configured');
  }
  const info = await transporter.sendMail({
    from: EMAIL_FROM || `Tesseract 2.0 <${EMAIL_USER}>`,
    to,
    subject,
    html,
  });
  return { sent: true, messageId: info.messageId };
}

async function saveOtp(email, otpHash, expiresAt) {
  if (adminClient) {
    const { error } = await adminClient.from('email_otps').upsert({
      email,
      otp_hash: otpHash,
      expires_at: expiresAt,
      attempts: 0,
      created_at: new Date().toISOString(),
    });
    if (!error) return;
  }
  memoryOtpStore.set(email, { otp_hash: otpHash, expires_at: expiresAt, attempts: 0 });
}

async function readOtp(email) {
  if (adminClient) {
    const { data, error } = await adminClient
      .from('email_otps')
      .select('*')
      .eq('email', email)
      .maybeSingle();
    if (!error && data) return { source: 'db', row: data };
  }
  const mem = memoryOtpStore.get(email);
  return mem ? { source: 'mem', row: mem } : null;
}

async function bumpOtpAttempts(email, source, currentAttempts) {
  if (source === 'db' && adminClient) {
    await adminClient
      .from('email_otps')
      .update({ attempts: currentAttempts + 1 })
      .eq('email', email);
  } else {
    const mem = memoryOtpStore.get(email);
    if (mem) mem.attempts = currentAttempts + 1;
  }
}

async function deleteOtp(email) {
  if (adminClient) {
    await adminClient.from('email_otps').delete().eq('email', email);
  }
  memoryOtpStore.delete(email);
}

function sendJson(res, status, data) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(status).json(data);
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
  return res;
}

async function readJsonBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return req.body ? JSON.parse(req.body) : {};
    }
    if (req.body && typeof req.body === 'object') {
      return req.body;
    }
    return {};
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    total += buf.length;
    if (total > 1024 * 1024) {
      throw new Error('Payload too large');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

/** Applies CORS headers for same-origin or configured cross-origin frontends. */
export function applyCors(req, res) {
  const origin = req.headers?.origin;
  if (!ALLOWED_ORIGINS.length) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
  } else if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

/** Reports configuration readiness without leaking secrets. */
export function handleHealth(_req, res) {
  return sendJson(res, 200, {
    ok: true,
    mailerConfigured: Boolean(EMAIL_USER && EMAIL_PASS),
    serviceRoleConfigured: Boolean(adminClient),
  });
}

/** Handles OTP verification, submission alerts, ticket issuance, and rejection notices. */
export async function handleEmail(req, res) {
  let payload;
  try {
    payload = (await readJsonBody(req)) || {};
  } catch {
    return sendJson(res, 400, { error: 'Invalid JSON request body' });
  }

  try {
    const { type } = payload;

    // 1. Send 3-digit OTP via Gmail SMTP
    if (type === 'send_otp') {
      const cleanEmail = String(payload.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return sendJson(res, 400, { error: 'Enter a valid email address.' });
      }

      const otp = generateThreeDigitOtp();
      const otpHash = sha256(`${cleanEmail}:${otp}:${OTP_SECRET}`);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      await saveOtp(cleanEmail, otpHash, expiresAt);

      const html = `
        <div style="font-family:Segoe UI,Arial,sans-serif;background:#070c0a;color:#f0ece1;padding:32px;border:1px solid #d6b77b;max-width:480px;margin:auto">
          <p style="letter-spacing:3px;font-size:11px;color:#d6b77b;margin:0 0 8px">TESSERACT 2.0 · EMAIL VERIFICATION</p>
          <h2 style="margin:0 0 14px;color:#82cca0">Your Verification OTP</h2>
          <p style="font-size:14px;color:#d8dfd9">Paste this 3-digit code on the website to verify your email and activate your account:</p>
          <div style="background:#0d1a14;border:1px solid #82cca0;padding:18px;text-align:center;margin:20px 0">
            <span style="font-size:36px;font-weight:700;letter-spacing:10px;color:#ffffff">${otp}</span>
          </div>
          <p style="font-size:12px;color:#8f9e96;margin:0">Valid for 10 minutes. Ignore this email if you did not request it.</p>
        </div>
      `;

      await sendMail({
        to: cleanEmail,
        subject: `Tesseract 2.0 — Your Verification Code: ${otp}`,
        html,
      });

      return sendJson(res, 200, { ok: true, message: '3-digit OTP sent to your email.' });
    }

    // 2. Verify 3-digit OTP & activate confirmed account
    if (type === 'verify_otp') {
      const cleanEmail = String(payload.email || '').trim().toLowerCase();
      const otp = String(payload.otp || '').trim();
      const password = String(payload.password || '');
      const fullName = String(payload.fullName || '').trim();

      if (!cleanEmail || !/^\d{3}$/.test(otp)) {
        return sendJson(res, 400, { error: 'Enter the 3-digit OTP code from your email.' });
      }
      if (password.length < 6) {
        return sendJson(res, 400, { error: 'Password must be at least 6 characters.' });
      }

      const found = await readOtp(cleanEmail);
      if (!found) {
        return sendJson(res, 400, { error: 'No OTP found for this email. Click Resend OTP.' });
      }
      const { source, row } = found;
      if (new Date(row.expires_at).getTime() < Date.now()) {
        return sendJson(res, 400, { error: 'OTP expired. Please request a new OTP.' });
      }
      if (row.attempts >= 5) {
        return sendJson(res, 429, { error: 'Too many wrong attempts. Please request a new OTP.' });
      }

      const expectedHash = sha256(`${cleanEmail}:${otp}:${OTP_SECRET}`);
      if (row.otp_hash !== expectedHash) {
        await bumpOtpAttempts(cleanEmail, source, row.attempts);
        return sendJson(res, 400, {
          error: 'Incorrect OTP. Please check your email and try again.',
        });
      }

      await deleteOtp(cleanEmail);

      if (adminClient) {
        const { error: createErr } = await adminClient.auth.admin.createUser({
          email: cleanEmail,
          password,
          email_confirm: true,
          user_metadata: { full_name: fullName },
        });
        if (createErr) {
          const msg = createErr.message.toLowerCase();
          if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
            const { data: listData } = await adminClient.auth.admin.listUsers({
              page: 1,
              perPage: 1000,
            });
            const existing = listData?.users?.find(
              (u) => (u.email || '').toLowerCase() === cleanEmail
            );
            if (existing && !existing.email_confirmed_at) {
              const { error: updUserErr } = await adminClient.auth.admin.updateUserById(
                existing.id,
                {
                  password,
                  email_confirm: true,
                  user_metadata: { full_name: fullName || existing.user_metadata?.full_name },
                }
              );
              if (updUserErr) return sendJson(res, 400, { error: updUserErr.message });
              return sendJson(res, 200, { ok: true, confirmed: true });
            }
            return sendJson(res, 409, { error: 'Account already exists. Please switch to Sign In.' });
          }
          return sendJson(res, 400, { error: createErr.message });
        }
        return sendJson(res, 200, { ok: true, confirmed: true });
      }

      const anonClient = createUserClient('');
      if (!anonClient) {
        return sendJson(res, 500, { error: 'Supabase URL/key missing on server.' });
      }
      const { data: signUpData, error: signUpErr } = await anonClient.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { full_name: fullName } },
      });
      if (signUpErr) return sendJson(res, 400, { error: signUpErr.message });
      if (!signUpData?.session) {
        return sendJson(res, 400, {
          error:
            'OTP matched, but Supabase still wants email confirmation because SUPABASE_SERVICE_ROLE_KEY is missing in environment variables.',
        });
      }
      return sendJson(res, 200, { ok: true, confirmed: true });
    }

    // 3. Authenticated registration / admin ticket emails
    const authHeader = req.headers?.authorization;
    if (!authHeader) return sendJson(res, 401, { error: 'Missing Authorization header' });

    const userClient = createUserClient(authHeader);
    if (!userClient) return sendJson(res, 500, { error: 'Supabase config missing on server.' });

    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) return sendJson(res, 401, { error: 'Unauthorized' });

    const { registrationId, ticketCode: rawTicketCode, expectedEvent, reason } = payload;
    const cleanTicketCode = String(rawTicketCode || '').trim().toUpperCase();
    if (!['submitted', 'ticket', 'rejected', 'checkin'].includes(type)) {
      return sendJson(res, 400, { error: 'Invalid request payload' });
    }
    if (type !== 'checkin' && !registrationId) {
      return sendJson(res, 400, { error: 'Invalid request payload' });
    }
    if (type === 'checkin' && !registrationId && !cleanTicketCode) {
      return sendJson(res, 400, { error: 'Missing registrationId or ticketCode for check-in' });
    }

    const callerEmail = (userData.user.email || '').toLowerCase();
    const dbReader = adminClient || userClient;

    if (type !== 'submitted') {
      let isAuthorizedAdmin = ADMIN_EMAILS.includes(callerEmail);
      if (!isAuthorizedAdmin) {
        const { data: rpcAdmin } = await userClient.rpc('is_organizer');
        isAuthorizedAdmin = Boolean(rpcAdmin);
      }
      if (!isAuthorizedAdmin) {
        return sendJson(res, 403, { error: 'Organizer authorization required' });
      }
    }

    let regQuery = dbReader.from('registrations').select('*');
    if (registrationId) {
      regQuery = regQuery.eq('id', registrationId);
    } else {
      regQuery = regQuery.eq('ticket_code', cleanTicketCode);
    }
    const { data: reg, error: regErr } = await regQuery.maybeSingle();

    if (regErr || !reg) {
      return sendJson(res, 404, {
        error: cleanTicketCode ? `Ticket ${cleanTicketCode} not found` : 'Registration not found',
      });
    }

    if (type === 'submitted') {
      if (reg.user_id !== userData.user.id) {
        return sendJson(res, 403, { error: 'Forbidden' });
      }
      const html = `
        <div style="font-family:Segoe UI,Arial,sans-serif;background:#070c0a;color:#f0ece1;padding:32px;border:1px solid #2b4739;max-width:560px;margin:auto">
          <p style="letter-spacing:3px;font-size:11px;color:#d6b77b;margin:0 0 8px">TESSERACT 2.0 · GNIT KOLKATA</p>
          <h2 style="margin:0 0 16px;color:#82cca0">Payment Proof Received</h2>
          <p>Hi ${escapeHtml(reg.participant_name)},</p>
          <p>Thank you for your interest in <strong>${escapeHtml(reg.event_name)}</strong> (${escapeHtml(reg.tier_label)} — ₹${reg.amount_inr}).</p>
          <p>We have received your payment screenshot and queued it for organizer verification. We will shortly verify your payment and confirm your ticket.</p>
          <p style="font-size:13px;color:#9eb0a7;margin-top:24px">Once verified, your ticket will be emailed to you and unlocked inside your Account portal on our website.</p>
        </div>
      `;
      const mail = await sendMail({
        to: reg.participant_email,
        subject: `Tesseract 2.0 — Payment Proof Received for ${reg.event_name}`,
        html,
      });
      return sendJson(res, 200, { ok: true, mail });
    }

    if (type === 'checkin') {
      if (reg.status !== 'confirmed') {
        return sendJson(res, 409, {
          error: `Entry denied: ticket status is "${reg.status}", not confirmed.`,
          registration: reg,
        });
      }
      const cleanExpectedEvent = String(expectedEvent || '').trim();
      if (
        cleanExpectedEvent &&
        cleanExpectedEvent.toLowerCase() !== String(reg.event_name || '').trim().toLowerCase()
      ) {
        return sendJson(res, 409, {
          error: `Wrong event gate: this ticket is for "${reg.event_name}", not "${cleanExpectedEvent}".`,
          wrongEvent: true,
          registration: reg,
        });
      }
      if (reg.checked_in_at) {
        return sendJson(res, 409, {
          error: `Already checked in at ${new Date(reg.checked_in_at).toLocaleString()} by ${reg.checked_in_by || 'organizer'}. Second entry blocked.`,
          alreadyCheckedIn: true,
          registration: reg,
        });
      }

      // Atomic conditional update so two simultaneous scans cannot check in twice
      const { data: updated, error: updErr } = await dbReader
        .from('registrations')
        .update({
          checked_in_at: new Date().toISOString(),
          checked_in_by: callerEmail,
        })
        .eq('id', reg.id)
        .eq('status', 'confirmed')
        .is('checked_in_at', null)
        .select('*')
        .maybeSingle();

      if (updErr) {
        const msg = updErr.message || 'Failed to update check-in status';
        if (msg.includes('checked_in_at')) {
          return sendJson(res, 500, {
            error:
              'Database is missing check-in columns (checked_in_at / checked_in_by). Run the SQL in supabase/schema.sql first.',
          });
        }
        return sendJson(res, 500, { error: msg });
      }

      if (!updated) {
        const { data: latest } = await dbReader
          .from('registrations')
          .select('*')
          .eq('id', reg.id)
          .maybeSingle();
        return sendJson(res, 409, {
          error: `Already checked in${latest?.checked_in_at ? ` at ${new Date(latest.checked_in_at).toLocaleString()}` : ''}. Second entry blocked.`,
          alreadyCheckedIn: true,
          registration: latest || reg,
        });
      }

      return sendJson(res, 200, { ok: true, registration: updated });
    }

    if (type === 'ticket') {
      const ticketCode =
        reg.ticket_code || `TSR-26-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

      const { data: updated, error: updErr } = await dbReader
        .from('registrations')
        .update({
          status: 'confirmed',
          ticket_code: ticketCode,
          admin_note: null,
          reviewed_by: callerEmail,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', registrationId)
        .select('*')
        .single();

      if (updErr) return sendJson(res, 500, { error: updErr.message });

      const html = `
        <div style="font-family:Segoe UI,Arial,sans-serif;background:#070c0a;color:#f0ece1;padding:32px;border:1px solid #d6b77b;max-width:560px;margin:auto">
          <p style="letter-spacing:3px;font-size:11px;color:#d6b77b;margin:0 0 8px">TESSERACT 2.0 · OFFICIAL ENTRY PASS</p>
          <h2 style="margin:0 0 12px;color:#82cca0">Here Is Your Ticket!</h2>
          <p>Hi ${escapeHtml(updated.participant_name)}, your payment has been verified and your seat is confirmed.</p>
          <div style="background:#0d1a14;border:1px solid #82cca0;padding:18px;margin:20px 0">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;color:#d6b77b">TICKET CODE</p>
            <p style="margin:0 0 14px;font-size:22px;font-weight:700;letter-spacing:2px;color:#ffffff">${escapeHtml(ticketCode)}</p>
            <p style="margin:4px 0;font-size:14px"><strong>Event:</strong> ${escapeHtml(updated.event_name)}</p>
            <p style="margin:4px 0;font-size:14px"><strong>Category:</strong> ${escapeHtml(updated.tier_label)} (₹${updated.amount_inr})</p>
            ${updated.team_name ? `<p style="margin:4px 0;font-size:14px"><strong>Team:</strong> ${escapeHtml(updated.team_name)}</p>` : ''}
            <p style="margin:4px 0;font-size:14px"><strong>College:</strong> ${escapeHtml(updated.college)}</p>
          </div>
          <p style="font-size:13px;color:#9eb0a7">Your digital pass is also available anytime under <strong>My Tickets</strong> in your account on the Tesseract website.</p>
        </div>
      `;
      const mail = await sendMail({
        to: updated.participant_email,
        subject: `Your Tesseract 2.0 Ticket — ${updated.event_name} (${ticketCode})`,
        html,
      });
      return sendJson(res, 200, { ok: true, registration: updated, mail });
    }

    if (type === 'rejected') {
      const cleanReason = (
        reason || 'Payment proof could not be matched with our bank records.'
      ).trim();
      const { data: updated, error: updErr } = await dbReader
        .from('registrations')
        .update({
          status: 'rejected',
          admin_note: cleanReason,
          reviewed_by: callerEmail,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', registrationId)
        .select('*')
        .single();

      if (updErr) return sendJson(res, 500, { error: updErr.message });

      const html = `
        <div style="font-family:Segoe UI,Arial,sans-serif;background:#070c0a;color:#f0ece1;padding:32px;border:1px solid #ff6b78;max-width:560px;margin:auto">
          <p style="letter-spacing:3px;font-size:11px;color:#d6b77b;margin:0 0 8px">TESSERACT 2.0 · PAYMENT VERIFICATION UPDATE</p>
          <h2 style="margin:0 0 12px;color:#ff6b78">Verification Requires Attention</h2>
          <p>Hi ${escapeHtml(updated.participant_name)},</p>
          <p>We reviewed your payment proof for <strong>${escapeHtml(updated.event_name)}</strong> (${escapeHtml(updated.tier_label)}), but could not confirm it yet:</p>
          <p style="background:#1a0d10;border-left:3px solid #ff6b78;padding:12px 14px">${escapeHtml(cleanReason)}</p>
          <p style="font-size:13px;color:#9eb0a7">Please sign in to the website and re-submit your registration with a clear payment screenshot.</p>
        </div>
      `;
      const mail = await sendMail({
        to: updated.participant_email,
        subject: `Tesseract 2.0 — Action Needed for ${updated.event_name}`,
        html,
      });
      return sendJson(res, 200, { ok: true, registration: updated, mail });
    }

    return sendJson(res, 400, { error: 'Unsupported action' });
  } catch (err) {
    console.error('[api/email] error:', err);
    return sendJson(res, 500, { error: err?.message || 'Unexpected backend error' });
  }
}
