import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import nodemailer from 'npm:nodemailer@6.9.10';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function escapeHtml(value: string) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function sha256Hex(value: string) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function generateThreeDigitOtp() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100 + (arr[0] % 900));
}

async function sendEmail(to: string, subject: string, html: string) {
  const emailUser = Deno.env.get('EMAIL_USER')?.trim();
  const emailPass = Deno.env.get('EMAIL_PASS')?.replace(/\s+/g, '');

  if (emailUser && emailPass) {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });
    const customFrom = Deno.env.get('EMAIL_FROM')?.trim();
    const fromLabel =
      customFrom && !customFrom.includes('resend.dev')
        ? customFrom
        : `Tesseract 2.0 <${emailUser}>`;
    const info = await transporter.sendMail({
      from: fromLabel,
      to,
      subject,
      html,
    });
    return { sent: true, provider: 'gmail', id: info.messageId };
  }

  const apiKey = Deno.env.get('RESEND_API_KEY')?.trim();
  const from = Deno.env.get('EMAIL_FROM') || 'Tesseract 2.0 <onboarding@resend.dev>';
  if (!apiKey) {
    return { sent: false, reason: 'Neither EMAIL_USER/EMAIL_PASS nor RESEND_API_KEY is configured' };
  }
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data?.message || `Resend failed (${resp.status})`);
  }
  return { sent: true, provider: 'resend', id: data?.id };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const payload = await req.json();
    const { type } = payload || {};

    // ── Public OTP Signup Flow (no user JWT yet) ────────────────────────────
    if (type === 'send_otp') {
      const cleanEmail = String(payload.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return json(400, { error: 'Enter a valid email address.' });
      }

      const otp = generateThreeDigitOtp();
      const otpHash = await sha256Hex(`${cleanEmail}:${otp}:${serviceRoleKey}`);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      const { error: dbErr } = await adminClient.from('email_otps').upsert({
        email: cleanEmail,
        otp_hash: otpHash,
        expires_at: expiresAt,
        attempts: 0,
        created_at: new Date().toISOString(),
      });
      if (dbErr) return json(500, { error: `OTP store failed: ${dbErr.message}` });

      const html = `
        <div style="font-family:Segoe UI,Arial,sans-serif;background:#070c0a;color:#f0ece1;padding:32px;border:1px solid #d6b77b;max-width:480px;margin:auto">
          <p style="letter-spacing:3px;font-size:11px;color:#d6b77b;margin:0 0 8px">TESSERACT 2.0 · EMAIL VERIFICATION</p>
          <h2 style="margin:0 0 14px;color:#82cca0">Your Verification OTP</h2>
          <p style="font-size:14px;color:#d8dfd9">Paste this 3-digit code on the website to verify your email and finish creating your account:</p>
          <div style="background:#0d1a14;border:1px solid #82cca0;padding:18px;text-align:center;margin:20px 0">
            <span style="font-size:36px;font-weight:700;letter-spacing:10px;color:#ffffff">${otp}</span>
          </div>
          <p style="font-size:12px;color:#8f9e96;margin:0">Valid for 10 minutes. Ignore this email if you did not request it.</p>
        </div>
      `;

      const mail = await sendEmail(cleanEmail, `Tesseract 2.0 — Your Verification Code: ${otp}`, html);
      if (!mail.sent) {
        return json(500, { error: mail.reason || 'Email sender is not configured.' });
      }
      return json(200, { ok: true, message: '3-digit OTP sent to your email.' });
    }

    if (type === 'verify_otp') {
      const cleanEmail = String(payload.email || '').trim().toLowerCase();
      const otp = String(payload.otp || '').trim();
      const password = String(payload.password || '');
      const fullName = String(payload.fullName || '').trim();

      if (!cleanEmail || !/^\d{3}$/.test(otp)) {
        return json(400, { error: 'Enter the 3-digit OTP code from your email.' });
      }
      if (password.length < 6) {
        return json(400, { error: 'Password must be at least 6 characters.' });
      }

      const { data: row, error: fetchErr } = await adminClient
        .from('email_otps')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (fetchErr || !row) {
        return json(400, { error: 'No OTP found for this email. Click Resend OTP.' });
      }
      if (new Date(row.expires_at).getTime() < Date.now()) {
        return json(400, { error: 'OTP expired. Please request a new OTP.' });
      }
      if (row.attempts >= 5) {
        return json(429, { error: 'Too many wrong attempts. Please request a new OTP.' });
      }

      const expectedHash = await sha256Hex(`${cleanEmail}:${otp}:${serviceRoleKey}`);
      if (row.otp_hash !== expectedHash) {
        await adminClient
          .from('email_otps')
          .update({ attempts: row.attempts + 1 })
          .eq('email', cleanEmail);
        return json(400, { error: 'Incorrect OTP. Please check your email and try again.' });
      }

      await adminClient.from('email_otps').delete().eq('email', cleanEmail);

      // Create user as already email-confirmed (bypasses Supabase Auth SMTP limit)
      const { error: createErr } = await adminClient.auth.admin.createUser({
        email: cleanEmail,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });

      if (createErr) {
        const msg = createErr.message.toLowerCase();
        if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
          const { data: listData } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
          const existing = listData?.users?.find((u) => (u.email || '').toLowerCase() === cleanEmail);
          if (existing && !existing.email_confirmed_at) {
            const { error: updUserErr } = await adminClient.auth.admin.updateUserById(existing.id, {
              password,
              email_confirm: true,
              user_metadata: { full_name: fullName || existing.user_metadata?.full_name },
            });
            if (updUserErr) return json(400, { error: updUserErr.message });
            return json(200, { ok: true, confirmed: true });
          }
          return json(409, { error: 'An account with this email already exists. Please switch to Sign In.' });
        }
        return json(400, { error: createErr.message });
      }

      return json(200, { ok: true, confirmed: true });
    }

    // ── Authenticated Registration / Admin Ticket Emails ──────────────────────
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json(401, { error: 'Missing Authorization header' });

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) return json(401, { error: 'Unauthorized' });

    const { registrationId, reason } = payload;
    if (!registrationId || !['submitted', 'ticket', 'rejected'].includes(type)) {
      return json(400, { error: 'Invalid request payload' });
    }

    const { data: reg, error: regErr } = await adminClient
      .from('registrations')
      .select('*')
      .eq('id', registrationId)
      .single();

    if (regErr || !reg) return json(404, { error: 'Registration not found' });

    const callerEmail = (userData.user.email || '').toLowerCase();

    if (type === 'submitted') {
      if (reg.user_id !== userData.user.id) {
        return json(403, { error: 'Forbidden' });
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
      const mail = await sendEmail(
        reg.participant_email,
        `Tesseract 2.0 — Payment Proof Received for ${reg.event_name}`,
        html
      );
      return json(200, { ok: true, mail });
    }

    // Admin actions: check organizer allowlist in DB or ADMIN_EMAILS secret
    const { data: dbAdmin } = await adminClient
      .from('admin_emails')
      .select('email')
      .ilike('email', callerEmail)
      .maybeSingle();

    const envAdmins = (Deno.env.get('ADMIN_EMAILS') || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (!dbAdmin && !envAdmins.includes(callerEmail)) {
      return json(403, { error: 'Organizer authorization required' });
    }

    if (type === 'ticket') {
      const ticketCode =
        reg.ticket_code ||
        `TSR-26-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

      const { data: updated, error: updErr } = await adminClient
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

      if (updErr) return json(500, { error: updErr.message });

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
      const mail = await sendEmail(
        updated.participant_email,
        `Your Tesseract 2.0 Ticket — ${updated.event_name} (${ticketCode})`,
        html
      );
      return json(200, { ok: true, registration: updated, mail });
    }

    if (type === 'rejected') {
      const cleanReason = (reason || 'Payment proof could not be matched with our bank records.').trim();
      const { data: updated, error: updErr } = await adminClient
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

      if (updErr) return json(500, { error: updErr.message });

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
      const mail = await sendEmail(
        updated.participant_email,
        `Tesseract 2.0 — Action Needed for ${updated.event_name}`,
        html
      );
      return json(200, { ok: true, registration: updated, mail });
    }

    return json(400, { error: 'Unsupported action' });
  } catch (err) {
    return json(500, { error: err instanceof Error ? err.message : 'Unexpected server error' });
  }
});
