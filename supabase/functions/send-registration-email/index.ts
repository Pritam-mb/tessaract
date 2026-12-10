import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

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

async function sendResendEmail(to: string, subject: string, html: string) {
  const apiKey = Deno.env.get('RESEND_API_KEY');
  const from = Deno.env.get('EMAIL_FROM') || 'Tesseract 2.0 <onboarding@resend.dev>';
  if (!apiKey) {
    return { sent: false, reason: 'RESEND_API_KEY not configured' };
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
  return { sent: true, id: data?.id };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json(401, { error: 'Missing Authorization header' });

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) return json(401, { error: 'Unauthorized' });

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { type, registrationId, reason } = await req.json();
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
      const mail = await sendResendEmail(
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
      const mail = await sendResendEmail(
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
      const mail = await sendResendEmail(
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
