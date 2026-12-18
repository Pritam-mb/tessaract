import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { callEmailApi } from '../lib/apiClient';
import AuthModal from './AuthModal';
import DeskQrScanner from './DeskQrScanner';
import './PortalPages.css';

export default function AdminDashboard() {
  const { user, loading, isAdmin, signOut, isConfigured } = useAuth();
  const [rows, setRows] = useState([]);
  const [signedUrls, setSignedUrls] = useState({});
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [scannerOpen, setScannerOpen] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadQueue = useCallback(async () => {
    if (!user || !isAdmin || !supabase) return;
    setFetching(true);
    setFeedback({ type: '', text: '' });
    try {
      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      const list = data || [];
      setRows(list);

      // Generate signed URLs for screenshots
      const paths = [...new Set(list.map((r) => r.proof_path).filter((p) => p && p !== 'free-entry'))];
      const urlMap = {};
      await Promise.all(
        paths.map(async (path) => {
          const { data: signed } = await supabase.storage.from('payment-proofs').createSignedUrl(path, 900);
          if (signed?.signedUrl) urlMap[path] = signed.signedUrl;
        })
      );
      setSignedUrls(urlMap);
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to load organizer queue.' });
    } finally {
      setFetching(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  async function handleSendTicket(reg) {
    if (!supabase) return;
    setBusyId(reg.id);
    setFeedback({ type: '', text: '' });
    try {
      let updatedReg = null;
      let mailSent = false;

      try {
        const data = await callEmailApi({ type: 'ticket', registrationId: reg.id });
        if (data?.registration) {
          updatedReg = data.registration;
          mailSent = Boolean(data?.mail?.sent);
        }
      } catch {
        // Fallback to direct RLS update if backend email server is offline
      }

      if (!updatedReg) {
        const ticketCode = reg.ticket_code || `TSR-26-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
        const { data: fallback, error: updErr } = await supabase
          .from('registrations')
          .update({
            status: 'confirmed',
            ticket_code: ticketCode,
            admin_note: null,
            reviewed_by: (user?.email || '').toLowerCase(),
            reviewed_at: new Date().toISOString(),
          })
          .eq('id', reg.id)
          .select('*')
          .single();
        if (updErr) throw updErr;
        updatedReg = fallback;
      }

      setRows((prev) =>
        prev.map((item) => (item.id === reg.id ? updatedReg : item))
      );
      const mailNote = mailSent
        ? 'Ticket email sent & added to participant account.'
        : 'Ticket unlocked in participant account (deploy Edge Function + Resend key to also send email).';
      setFeedback({
        type: 'success',
        text: `Ticket ${updatedReg.ticket_code} issued for ${reg.participant_name}. ${mailNote}`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to issue ticket.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(reg) {
    if (!supabase) return;
    setBusyId(reg.id);
    setFeedback({ type: '', text: '' });
    const cleanReason =
      rejectReason.trim() || 'Payment proof could not be verified against bank history.';
    try {
      let updatedReg = null;

      try {
        const data = await callEmailApi({
          type: 'rejected',
          registrationId: reg.id,
          reason: cleanReason,
        });
        if (data?.registration) {
          updatedReg = data.registration;
        }
      } catch {
        // Fallback to direct RLS update if backend email server is offline
      }

      if (!updatedReg) {
        const { data: fallback, error: updErr } = await supabase
          .from('registrations')
          .update({
            status: 'rejected',
            admin_note: cleanReason,
            reviewed_by: (user?.email || '').toLowerCase(),
            reviewed_at: new Date().toISOString(),
          })
          .eq('id', reg.id)
          .select('*')
          .single();
        if (updErr) throw updErr;
        updatedReg = fallback;
      }

      setRows((prev) =>
        prev.map((item) => (item.id === reg.id ? updatedReg : item))
      );
      setRejectTarget(null);
      setRejectReason('');
      setFeedback({ type: 'info', text: `Marked ${reg.participant_name}'s submission as rejected.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to reject registration.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleCheckIn(reg, expectedEvent = '', explicitTicketCode = '') {
    if (!supabase) {
      return { ok: false, message: 'Supabase client is not configured.' };
    }

    const cleanCode = String(explicitTicketCode || reg?.ticket_code || '')
      .trim()
      .toUpperCase();
    const targetReg =
      reg ||
      rows.find((item) => String(item.ticket_code || '').trim().toUpperCase() === cleanCode) ||
      null;

    setBusyId(targetReg?.id || cleanCode || 'checkin');
    setFeedback({ type: '', text: '' });

    try {
      try {
        const data = await callEmailApi({
          type: 'checkin',
          registrationId: targetReg?.id,
          ticketCode: cleanCode,
          expectedEvent,
        });
        const updatedReg = data?.registration;
        if (updatedReg) {
          setRows((prev) => {
            const exists = prev.some((item) => item.id === updatedReg.id);
            return exists
              ? prev.map((item) => (item.id === updatedReg.id ? updatedReg : item))
              : [updatedReg, ...prev];
          });
          setFeedback({
            type: 'success',
            text: `Checked in ${updatedReg.participant_name} (${updatedReg.ticket_code}) for ${updatedReg.event_name}. Re-entry is now locked.`,
          });
          return { ok: true, registration: updatedReg };
        }
      } catch (apiErr) {
        // Authoritative JSON error from backend API (ignore Vite proxy 500 / 404 when server is offline)
        if (apiErr?.data?.error) {
          const errReg = apiErr.data?.registration || targetReg;
          if (apiErr.data?.registration) {
            setRows((prev) =>
              prev.map((item) =>
                item.id === apiErr.data.registration.id ? apiErr.data.registration : item
              )
            );
          }
          setFeedback({ type: 'error', text: apiErr.message });
          return {
            ok: false,
            alreadyCheckedIn: Boolean(apiErr.data?.alreadyCheckedIn),
            wrongEvent: Boolean(apiErr.data?.wrongEvent),
            message: apiErr.message,
            registration: errReg,
          };
        }
        // Network / proxy error (backend offline) -> fall back to direct Supabase RLS atomic check-in
      }

      let resolvedReg = targetReg;
      if (!resolvedReg && cleanCode) {
        const { data: found, error: findErr } = await supabase
          .from('registrations')
          .select('*')
          .eq('ticket_code', cleanCode)
          .maybeSingle();
        if (findErr) throw findErr;
        resolvedReg = found;
      }

      if (!resolvedReg) {
        const msg = cleanCode
          ? `Ticket ${cleanCode} not found.`
          : 'Registration record not found.';
        setFeedback({ type: 'error', text: msg });
        return { ok: false, message: msg };
      }

      if (resolvedReg.status !== 'confirmed') {
        const msg = `Entry denied: ticket status is "${resolvedReg.status}", not confirmed.`;
        setFeedback({ type: 'error', text: msg });
        return { ok: false, message: msg, registration: resolvedReg };
      }

      const cleanGate = String(expectedEvent || '').trim();
      if (
        cleanGate &&
        cleanGate.toLowerCase() !== String(resolvedReg.event_name || '').trim().toLowerCase()
      ) {
        const msg = `Wrong event gate: pass is for "${resolvedReg.event_name}", not "${cleanGate}".`;
        setFeedback({ type: 'error', text: msg });
        return { ok: false, wrongEvent: true, message: msg, registration: resolvedReg };
      }

      if (resolvedReg.checked_in_at) {
        const msg = `Already checked in at ${new Date(resolvedReg.checked_in_at).toLocaleString()} by ${resolvedReg.checked_in_by || 'organizer'}. Second entry blocked.`;
        setFeedback({ type: 'error', text: msg });
        return { ok: false, alreadyCheckedIn: true, message: msg, registration: resolvedReg };
      }

      const { data: updated, error: updErr } = await supabase
        .from('registrations')
        .update({
          checked_in_at: new Date().toISOString(),
          checked_in_by: (user?.email || '').toLowerCase(),
        })
        .eq('id', resolvedReg.id)
        .eq('status', 'confirmed')
        .is('checked_in_at', null)
        .select('*')
        .maybeSingle();

      if (updErr) {
        if ((updErr.message || '').includes('checked_in_at')) {
          throw new Error(
            'Missing check-in database columns (checked_in_at / checked_in_by). Run the SQL in supabase/schema.sql in your Supabase SQL Editor.'
          );
        }
        throw updErr;
      }

      if (!updated) {
        const { data: latest } = await supabase
          .from('registrations')
          .select('*')
          .eq('id', resolvedReg.id)
          .maybeSingle();
        if (latest) {
          setRows((prev) => prev.map((item) => (item.id === latest.id ? latest : item)));
        }
        const msg = `Already checked in${latest?.checked_in_at ? ` at ${new Date(latest.checked_in_at).toLocaleString()}` : ''}. Second entry blocked.`;
        setFeedback({ type: 'error', text: msg });
        return {
          ok: false,
          alreadyCheckedIn: true,
          message: msg,
          registration: latest || resolvedReg,
        };
      }

      setRows((prev) => {
        const exists = prev.some((item) => item.id === updated.id);
        return exists
          ? prev.map((item) => (item.id === updated.id ? updated : item))
          : [updated, ...prev];
      });
      setFeedback({
        type: 'success',
        text: `Checked in ${updated.participant_name} (${updated.ticket_code}) for ${updated.event_name}. Re-entry is now locked.`,
      });
      return { ok: true, registration: updated };
    } catch (err) {
      const msg = err?.message || 'Failed to complete check-in.';
      setFeedback({ type: 'error', text: msg });
      return { ok: false, message: msg, registration: targetReg };
    } finally {
      setBusyId(null);
    }
  }

  const pendingCount = rows.filter((r) => r.status === 'pending').length;
  const confirmedCount = rows.filter((r) => r.status === 'confirmed').length;
  const checkedInCount = rows.filter((r) => r.status === 'confirmed' && Boolean(r.checked_in_at)).length;
  const readyCheckInCount = confirmedCount - checkedInCount;
  const rejectedCount = rows.filter((r) => r.status === 'rejected').length;
  const confirmedRevenue = rows
    .filter((r) => r.status === 'confirmed')
    .reduce((sum, r) => sum + (Number(r.amount_inr) || 0), 0);

  const visible = rows.filter((r) => {
    if (filter === 'checked_in') {
      if (r.status !== 'confirmed' || !r.checked_in_at) return false;
    } else if (filter === 'ready_checkin') {
      if (r.status !== 'confirmed' || r.checked_in_at) return false;
    } else if (filter !== 'all' && r.status !== filter) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [
      r.participant_name,
      r.participant_email,
      r.event_name,
      r.college,
      r.team_name,
      r.utr_number,
      r.ticket_code,
    ]
      .filter(Boolean)
      .some((v) => v.toLowerCase().includes(q));
  });

  const allSearchMatches = search.trim()
    ? rows.filter((r) =>
        [
          r.participant_name,
          r.participant_email,
          r.event_name,
          r.college,
          r.team_name,
          r.utr_number,
          r.ticket_code,
        ]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(search.trim().toLowerCase()))
      ).length
    : 0;

  return (
    <section className="portal-page">
      <div className="portal-page-header">
        <div>
          <p className="portal-eyebrow">TVA ORGANIZER CONSOLE</p>
          <h1>PAYMENT VERIFICATION <em>QUEUE</em></h1>
        </div>
        {user && (
          <div className="account-actions">
            <span className="account-email">{user.email}</span>
            <a className="portal-secondary-btn" href="#/account">MY ACCOUNT</a>
            {isAdmin && (
              <>
                <button
                  type="button"
                  className={scannerOpen ? 'portal-primary-btn small' : 'portal-secondary-btn'}
                  onClick={() => setScannerOpen((v) => !v)}
                >
                  {scannerOpen ? 'HIDE QR SCANNER' : 'OPEN QR SCANNER'}
                </button>
                <button type="button" className="portal-secondary-btn" onClick={loadQueue}>
                  REFRESH QUEUE
                </button>
              </>
            )}
            <button type="button" className="portal-secondary-btn" onClick={signOut}>
              SIGN OUT
            </button>
          </div>
        )}
      </div>

      {!isConfigured && (
        <div className="portal-alert warn">
          Supabase is not configured yet in <code>.env</code>. See <code>supabase/SETUP.md</code> to connect the Admin Queue.
        </div>
      )}

      {loading ? (
        <div className="portal-empty">Checking organizer clearance...</div>
      ) : !user ? (
        <div className="portal-auth-wrap">
          <AuthModal embedded initialMode="signin" />
        </div>
      ) : !isAdmin ? (
        <div className="portal-alert error">
          <strong>Organizer Clearance Required.</strong> Signed in as <code>{user.email}</code>, which is not in the authorized organizer list (<code>public.admin_emails</code> in Supabase).
        </div>
      ) : (
        <>
          <div className="admin-stats">
            <div className="stat-card"><span>PENDING VERIFICATION</span><strong>{pendingCount}</strong></div>
            <div className="stat-card"><span>TICKETS ISSUED</span><strong>{confirmedCount}</strong></div>
            <div className="stat-card"><span>CHECKED IN AT DESK</span><strong>{checkedInCount}</strong></div>
            <div className="stat-card"><span>VERIFIED COLLECTION</span><strong>₹{confirmedRevenue.toLocaleString('en-IN')}</strong></div>
          </div>

          {scannerOpen && (
            <DeskQrScanner rows={rows} onCheckIn={handleCheckIn} busyId={busyId} />
          )}

          {feedback.text && <div className={`portal-alert ${feedback.type}`}>{feedback.text}</div>}

          <div className="admin-toolbar">
            <div className="admin-filters" role="tablist">
              {[
                ['pending', `Pending (${pendingCount})`],
                ['confirmed', `Confirmed (${confirmedCount})`],
                ['ready_checkin', `Ready for Entry (${readyCheckInCount})`],
                ['checked_in', `Checked In (${checkedInCount})`],
                ['rejected', `Rejected (${rejectedCount})`],
                ['all', `All (${rows.length})`],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-button ${filter === key ? 'on' : ''}`}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="admin-search"
              placeholder="Search name, email, event, UTR or ticket code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {fetching ? (
            <div className="portal-empty">Loading payment screenshots...</div>
          ) : visible.length === 0 ? (
            <div className="portal-empty">
              <p>No registrations matching this filter.</p>
              {search.trim() && filter !== 'all' && allSearchMatches > 0 && (
                <button
                  type="button"
                  className="portal-primary-btn small"
                  onClick={() => setFilter('all')}
                >
                  SHOW {allSearchMatches} MATCH{allSearchMatches === 1 ? '' : 'ES'} IN ALL REGISTRATIONS
                </button>
              )}
            </div>
          ) : (
            <div className="admin-queue">
              {visible.map((reg) => {
                const thumbUrl = signedUrls[reg.proof_path];
                const allSearchMatches = search.trim()
    ? rows.filter((r) =>
        [
          r.participant_name,
          r.participant_email,
          r.event_name,
          r.college,
          r.team_name,
          r.utr_number,
          r.ticket_code,
        ]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(search.trim().toLowerCase()))
      ).length
    : 0;

  return (
                  <article
                    key={reg.id}
                    className={`queue-card status-${reg.status}${reg.checked_in_at ? ' is-checked-in' : ''}`}
                  >
                    <div className="queue-proof-col">
                      {reg.proof_path === 'free-entry' ? (
                        <div className="proof-free">FREE ENTRY</div>
                      ) : thumbUrl ? (
                        <button
                          type="button"
                          className="proof-thumb-btn"
                          onClick={() => setLightboxUrl(thumbUrl)}
                          title="Click to inspect full screenshot"
                        >
                          <img src={thumbUrl} alt={`Payment proof from ${reg.participant_name}`} />
                          <span>ZOOM SCREENSHOT ↗</span>
                        </button>
                      ) : (
                        <div className="proof-free">LOADING PROOF...</div>
                      )}
                    </div>

                    <div className="queue-info-col">
                      <div className="queue-top">
                        <span className={`status-badge ${reg.status}`}>{reg.status.toUpperCase()}</span>
                        <span className="queue-date">{new Date(reg.created_at).toLocaleString()}</span>
                      </div>
                      <h4>{reg.event_name} — {reg.tier_label}</h4>
                      <div className="queue-details">
                        <div><span>PARTICIPANT</span><strong>{reg.participant_name}</strong></div>
                        <div><span>EMAIL</span><strong>{reg.participant_email}</strong></div>
                        <div><span>PHONE</span><strong>{reg.phone}</strong></div>
                        <div><span>COLLEGE</span><strong>{reg.college}</strong></div>
                        {reg.team_name && <div><span>TEAM</span><strong>{reg.team_name}</strong></div>}
                        <div><span>AMOUNT</span><strong>{reg.amount_inr === 0 ? 'FREE' : `₹${reg.amount_inr}`}</strong></div>
                        <div><span>UTR / REF</span><strong>{reg.utr_number || 'Not entered'}</strong></div>
                        {reg.ticket_code && <div><span>TICKET CODE</span><strong>{reg.ticket_code}</strong></div>}
                        {reg.status === 'confirmed' && (
                          <div>
                            <span>VENUE ENTRY</span>
                            <strong className={reg.checked_in_at ? 'entry-used-text' : 'entry-pending-text'}>
                              {reg.checked_in_at
                                ? `Checked in · ${new Date(reg.checked_in_at).toLocaleTimeString()}`
                                : 'Not checked in yet'}
                            </strong>
                          </div>
                        )}
                      </div>
                      {reg.admin_note && <p className="reject-reason">Reason: {reg.admin_note}</p>}
                    </div>

                    <div className="queue-actions-col">
                      {reg.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            className="portal-primary-btn small"
                            disabled={busyId === reg.id}
                            onClick={() => handleSendTicket(reg)}
                          >
                            {busyId === reg.id ? 'SENDING...' : 'SEND TICKET ✓'}
                          </button>
                          {rejectTarget === reg.id ? (
                            <div className="reject-box">
                              <input
                                type="text"
                                placeholder="Reason (optional)"
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                              />
                              <div className="reject-btns">
                                <button
                                  type="button"
                                  className="portal-danger-btn"
                                  disabled={busyId === reg.id}
                                  onClick={() => handleReject(reg)}
                                >
                                  CONFIRM REJECT
                                </button>
                                <button
                                  type="button"
                                  className="portal-secondary-btn"
                                  onClick={() => setRejectTarget(null)}
                                >
                                  CANCEL
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="portal-secondary-btn"
                              disabled={busyId === reg.id}
                              onClick={() => {
                                setRejectTarget(reg.id);
                                setRejectReason('');
                              }}
                            >
                              REJECT
                            </button>
                          )}
                        </>
                      )}
                      {reg.status === 'confirmed' && (
                        <>
                          {reg.checked_in_at ? (
                            <div className="checkin-locked-box">
                              <span className="checkin-locked-badge">CHECKED IN ✓</span>
                              <small>
                                Entered at {new Date(reg.checked_in_at).toLocaleString()}
                                {reg.checked_in_by ? ` · ${reg.checked_in_by}` : ''}
                              </small>
                              <em>Duplicate entry blocked</em>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="portal-primary-btn small"
                              disabled={busyId === reg.id}
                              onClick={() => handleCheckIn(reg)}
                            >
                              {busyId === reg.id ? 'CHECKING IN...' : 'CHECK IN ENTRY ✓'}
                            </button>
                          )}
                          <span className="issued-note">
                            Ticket sent by {reg.reviewed_by || 'organizer'}
                          </span>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {lightboxUrl && (
        <div className="portal-backdrop" onClick={() => setLightboxUrl('')}>
          <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button className="portal-close" onClick={() => setLightboxUrl('')} aria-label="Close screenshot">
              &#215;
            </button>
            <img src={lightboxUrl} alt="Full payment screenshot" />
          </div>
        </div>
      )}
    </section>
  );
}
