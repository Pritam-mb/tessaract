import React, { useCallback, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { realms } from './eventData';
import AuthModal from './AuthModal';
import './PortalPages.css';

function TicketPassCard({ reg }) {
  const [qrUrl, setQrUrl] = useState('');
  const division = realms.find((r) => r.id === reg.division_id);
  const accent = division?.color || '#82cca0';

  useEffect(() => {
    const payload = JSON.stringify({
      ticket: reg.ticket_code,
      event: reg.event_name,
      tier: reg.tier_label,
      name: reg.participant_name,
    });
    QRCode.toDataURL(payload, { width: 150, margin: 1, color: { dark: '#07140f', light: '#f4efe4' } })
      .then(setQrUrl)
      .catch(() => {});
  }, [reg]);

  return (
    <article className="ticket-pass" style={{ '--stone': accent }}>
      <div className="ticket-pass-left">
        <div className="ticket-pass-top">
          <span>{division ? `${division.name.toUpperCase()} DIVISION` : 'TESSERACT 2.0'}</span>
          <span className={reg.checked_in_at ? 'ticket-used-badge' : 'ticket-verified'}>
            {reg.checked_in_at ? 'CHECKED IN ✓' : 'CONFIRMED PASS'}
          </span>
        </div>
        <h4>{reg.event_name}</h4>
        <p className="ticket-tier">
          {reg.tier_label} · {reg.amount_inr === 0 ? 'FREE ENTRY' : `₹${reg.amount_inr} PAID`}
          {reg.checked_in_at ? ` · Entered ${new Date(reg.checked_in_at).toLocaleString()}` : ''}
        </p>
        <div className="ticket-meta-grid">
          <div>
            <span>PARTICIPANT</span>
            <strong>{reg.participant_name}</strong>
          </div>
          {reg.team_name && (
            <div>
              <span>TEAM</span>
              <strong>{reg.team_name}</strong>
            </div>
          )}
          <div>
            <span>COLLEGE</span>
            <strong>{reg.college}</strong>
          </div>
          <div>
            <span>TICKET ID</span>
            <strong className="ticket-code-text">{reg.ticket_code}</strong>
          </div>
        </div>
      </div>
      <div className="ticket-pass-right">
        {qrUrl && <img src={qrUrl} alt={`QR pass for ${reg.ticket_code}`} className="ticket-qr" />}
        <span>{reg.checked_in_at ? 'ENTRY RECORDED' : 'SHOW AT VENUE'}</span>
      </div>
    </article>
  );
}

export default function AccountPortal() {
  const { user, loading, isAdmin, signOut, isConfigured } = useAuth();
  const [rows, setRows] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');
  const [proofPreview, setProofPreview] = useState(null);

  const loadRegistrations = useCallback(async () => {
    if (!user || !supabase) return;
    setFetching(true);
    setError('');
    try {
      const { data, error: qErr } = await supabase
        .from('registrations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (qErr) throw qErr;
      setRows(data || []);
    } catch (err) {
      setError(err?.message || 'Failed to load your registrations.');
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  async function openProof(path) {
    if (!supabase || !path || path === 'free-entry') return;
    const { data, error: urlErr } = await supabase.storage
      .from('payment-proofs')
      .createSignedUrl(path, 300);
    if (urlErr || !data?.signedUrl) {
      setError('Could not load screenshot preview.');
      return;
    }
    setProofPreview(data.signedUrl);
  }

  const confirmed = rows.filter((r) => r.status === 'confirmed');
  const pendingOrRejected = rows.filter((r) => r.status !== 'confirmed');

  return (
    <section className="portal-page">
      <div className="portal-page-header">
        <div>
          <p className="portal-eyebrow">PARTICIPANT ACCOUNT</p>
          <h1>MY TICKETS &amp; <em>REGISTRATIONS</em></h1>
        </div>
        {user && (
          <div className="account-actions">
            <span className="account-email">{user.email}</span>
            {isAdmin && (
              <a className="portal-secondary-btn" href="#/admin">
                ORGANIZER QUEUE ↗
              </a>
            )}
            <button type="button" className="portal-secondary-btn" onClick={loadRegistrations}>
              REFRESH
            </button>
            <button type="button" className="portal-secondary-btn" onClick={signOut}>
              SIGN OUT
            </button>
          </div>
        )}
      </div>

      {!isConfigured && (
        <div className="portal-alert warn">
          Supabase is not configured yet in <code>.env</code>. See <code>supabase/SETUP.md</code> to connect accounts and tickets.
        </div>
      )}

      {loading ? (
        <div className="portal-empty">Loading account...</div>
      ) : !user ? (
        <div className="portal-auth-wrap">
          <AuthModal embedded initialMode="signin" />
        </div>
      ) : (
        <>
          {error && <div className="portal-alert error">{error}</div>}

          <div className="portal-block">
            <div className="block-heading">
              <h2>CONFIRMED EVENT TICKETS ({confirmed.length})</h2>
              <a href="#/events" className="portal-link">REGISTER ANOTHER EVENT ↗</a>
            </div>
            {fetching ? (
              <div className="portal-empty">Fetching your tickets...</div>
            ) : confirmed.length === 0 ? (
              <div className="portal-empty">
                No confirmed tickets yet. Once an organizer verifies your payment proof, your ticket will appear here and arrive by email.
              </div>
            ) : (
              <div className="ticket-grid">
                {confirmed.map((reg) => (
                  <TicketPassCard key={reg.id} reg={reg} />
                ))}
              </div>
            )}
          </div>

          <div className="portal-block">
            <div className="block-heading">
              <h2>VERIFICATION STATUS ({pendingOrRejected.length})</h2>
            </div>
            {pendingOrRejected.length === 0 ? (
              <div className="portal-empty">No pending or rejected submissions.</div>
            ) : (
              <div className="status-list">
                {pendingOrRejected.map((reg) => (
                  <div key={reg.id} className={`status-row status-${reg.status}`}>
                    <div>
                      <span className={`status-badge ${reg.status}`}>
                        {reg.status === 'pending' ? 'AWAITING PAYMENT VERIFICATION' : 'ACTION NEEDED'}
                      </span>
                      <h4>{reg.event_name} — {reg.tier_label}</h4>
                      <p>
                        Amount: {reg.amount_inr === 0 ? 'FREE' : `₹${reg.amount_inr}`}
                        {reg.utr_number ? ` · UTR: ${reg.utr_number}` : ''} · Submitted{' '}
                        {new Date(reg.created_at).toLocaleString()}
                      </p>
                      {reg.admin_note && <p className="reject-reason">Note: {reg.admin_note}</p>}
                    </div>
                    <div className="status-row-actions">
                      {reg.proof_path !== 'free-entry' && (
                        <button
                          type="button"
                          className="portal-secondary-btn"
                          onClick={() => openProof(reg.proof_path)}
                        >
                          VIEW SCREENSHOT
                        </button>
                      )}
                      {reg.status === 'rejected' && (
                        <a href="#/events" className="portal-primary-btn small">
                          RE-REGISTER →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {proofPreview && (
        <div className="portal-backdrop" onClick={() => setProofPreview(null)}>
          <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button className="portal-close" onClick={() => setProofPreview(null)} aria-label="Close preview">
              &#215;
            </button>
            <img src={proofPreview} alt="Submitted payment screenshot" />
          </div>
        </div>
      )}
    </section>
  );
}
