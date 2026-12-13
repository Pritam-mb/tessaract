import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { useAuth } from '../context/AuthContext';
import { supabase, PAYMENT_CONFIG } from '../lib/supabaseClient';
import { callEmailApi } from '../lib/apiClient';
import { realms, getEventPricing } from './eventData';
import AuthModal from './AuthModal';
import './PortalPages.css';

function resolveSelectionFromHash(hashStr) {
  const queryPart = (hashStr || location.hash).split('?')[1] || '';
  const params = new URLSearchParams(queryPart);
  const reqDiv = params.get('division')?.toLowerCase();
  const reqEvent = params.get('event');

  let matchedRealm = realms.find((r) => r.id === reqDiv);
  let matchedEvent = null;

  if (reqEvent && matchedRealm) {
    matchedEvent = matchedRealm.events.find(
      (ev) => ev[0].toLowerCase() === reqEvent.toLowerCase()
    );
  }
  if (reqEvent && !matchedEvent) {
    for (const r of realms) {
      const found = r.events.find(
        (ev) => ev[0].toLowerCase() === reqEvent.toLowerCase()
      );
      if (found) {
        matchedRealm = r;
        matchedEvent = found;
        break;
      }
    }
  }

  const realm = matchedRealm || realms[0];
  const event = matchedEvent || realm.events[0];
  return { realmId: realm.id, eventName: event[0] };
}

export default function RegistrationPage({ hash }) {
  const { user, isConfigured } = useAuth();
  const initial = useMemo(() => resolveSelectionFromHash(hash), [hash]);
  const [selectedRealmId, setSelectedRealmId] = useState(initial.realmId);
  const [selectedEventName, setSelectedEventName] = useState(initial.eventName);

  useEffect(() => {
    const resolved = resolveSelectionFromHash(hash);
    setSelectedRealmId(resolved.realmId);
    setSelectedEventName(resolved.eventName);
    setTierIdx(0);
    setSubmittedReg(null);
    setError('');
  }, [hash]);

  const realm = realms.find((r) => r.id === selectedRealmId) || realms[0];
  const event =
    realm.events.find((ev) => ev[0] === selectedEventName) || realm.events[0];

  const pricing = getEventPricing(event[0]);
  const [tierIdx, setTierIdx] = useState(0);
  const selectedTier = pricing.tiers[tierIdx] || pricing.tiers[0];
  const isFree = selectedTier.fee === 0;

  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [teamName, setTeamName] = useState('');
  const [utr, setUtr] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [staticQrError, setStaticQrError] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedReg, setSubmittedReg] = useState(null);

  useEffect(() => {
    if (user?.user_metadata?.full_name && !fullName) {
      setFullName(user.user_metadata.full_name);
    }
  }, [user, fullName]);

  useEffect(() => {
    if (isFree || !PAYMENT_CONFIG.upiId) {
      setQrDataUrl('');
      return;
    }
    const upiUri = `upi://pay?pa=${encodeURIComponent(PAYMENT_CONFIG.upiId)}&pn=${encodeURIComponent(
      PAYMENT_CONFIG.upiName
    )}&am=${selectedTier.fee}&cu=INR&tn=${encodeURIComponent(`Tesseract - ${event[0]}`)}`;

    QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 2,
      color: { dark: '#06120e', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [event, selectedTier.fee, isFree]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleRealmChange(nextRealmId) {
    const nextRealm = realms.find((r) => r.id === nextRealmId) || realms[0];
    setSelectedRealmId(nextRealm.id);
    setSelectedEventName(nextRealm.events[0][0]);
    setTierIdx(0);
    setSubmittedReg(null);
    setError('');
  }

  function handleEventChange(nextEventName) {
    setSelectedEventName(nextEventName);
    setTierIdx(0);
    setSubmittedReg(null);
    setError('');
  }

  function handleFileChange(e) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!picked.type.startsWith('image/')) {
      setError('Please upload an image screenshot (PNG, JPG, or WEBP).');
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      setError('Screenshot must be under 5 MB.');
      return;
    }
    setError('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user || !supabase) return;
    if (!isFree && !file) {
      setError('Please upload your payment screenshot before submitting.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      let proofPath = 'free-entry';
      if (!isFree && file) {
        const ext = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '');
        const objectPath = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('payment-proofs')
          .upload(objectPath, file, { cacheControl: '3600', upsert: false });
        if (uploadErr) throw uploadErr;
        proofPath = objectPath;
      }

      const { data: inserted, error: insertErr } = await supabase
        .from('registrations')
        .insert({
          user_id: user.id,
          participant_email: user.email,
          participant_name: fullName.trim(),
          phone: phone.trim(),
          college: college.trim(),
          team_name: teamName.trim() || null,
          event_name: event[0],
          division_id: realm.id,
          tier_label: selectedTier.label,
          amount_inr: selectedTier.fee,
          utr_number: utr.trim() || null,
          proof_path: proofPath,
          status: 'pending',
        })
        .select('*')
        .single();

      if (insertErr) throw insertErr;

      let emailWarning = '';
      try {
        await callEmailApi({ type: 'submitted', registrationId: inserted.id });
      } catch (mailErr) {
        emailWarning = `Note: Email could not be sent (${mailErr?.message || 'check backend server'}).`;
      }

      setSubmittedReg({ ...inserted, emailWarning });
    } catch (err) {
      setError(err?.message || 'Could not submit registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const missLine = !user
    ? '“HEY Y’ALL! SIGN IN OR CREATE A VARIANT ACCOUNT FIRST TO REGISTER.”'
    : submittedReg
    ? '“HOT DOG! PROOF LOGGED — CHECK YOUR EMAIL & MY TICKETS SOON!”'
    : isFree
    ? '“FILL IN YOUR DETAILS & SUBMIT TO RESERVE YOUR SLOT!”'
    : '“FILL YOUR DETAILS, SCAN THE UPI QR & UPLOAD PAYMENT PROOF!”';

  return (
    <section
      className="tempad-register-page"
      style={{ '--stone': realm.color }}
      aria-labelledby="reg-event-title"
    >
      <div className="tempad-reg-shell tempad-fullscreen">
        {/* Left Metallic Grip Module with Glowing Cyan Crescent Rim */}
        <div className="tempad-reg-grip" aria-hidden="true">
          <div className="tempad-reg-cap" />
          <div className="tempad-reg-well">
            <div className="tempad-reg-crescent" />
          </div>
          <div className="tempad-reg-cap" />
        </div>

        {/* Main Brushed Metal Chassis & Dark Amber Pixel-Grid CRT Screen */}
        <div className="tempad-reg-chassis">
          <div className="tempad-reg-crt">
            {/* Top CRT Status Bar */}
            <div className="crt-reg-topbar">
              <div className="crt-reg-status">
                <span className="crt-reg-dot" aria-hidden="true" />
                <span>MISS MINUTES REGISTRY // {realm.name.toUpperCase()}</span>
              </div>
              <div className="crt-reg-top-actions">
                <span className="crt-reg-file">FILE: {event[0].toUpperCase()}</span>
                <a href="#/events" className="crt-reg-close">
                  ← BACK TO EVENTS
                </a>
              </div>
            </div>

            {/* Two-Pane Interior inside Miss Minutes' TemPad CRT */}
            <div className="crt-reg-layout">
              {/* Left Sidebar: Miss Minutes Mascot + Switcher + Active Fee Readout */}
              <aside className="crt-reg-sidebar">
                <div className="crt-reg-miss-stage">
                  <div className="crt-reg-glyphs" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <img
                    src="/assets/miss-minutes-crt.png"
                    alt="Miss Minutes pointing toward registration terminal"
                    className="crt-reg-miss-img"
                    draggable="false"
                  />
                </div>

                <p className="crt-reg-speech">{missLine}</p>

                {/* Direct Division / Event Selector inside Miss Minutes TemPad */}
                <div className="crt-reg-switcher">
                  <label>
                    <span>SWITCH DIVISION</span>
                    <select
                      value={realm.id}
                      onChange={(e) => handleRealmChange(e.target.value)}
                    >
                      {realms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>SWITCH EVENT</span>
                    <select
                      value={event[0]}
                      onChange={(e) => handleEventChange(e.target.value)}
                    >
                      {realm.events.map((ev) => (
                        <option key={ev[0]} value={ev[0]}>
                          {ev[0].toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="crt-reg-event-box">
                  <span>ACTIVE EVENT</span>
                  <strong>{event[0]}</strong>
                  <div className="crt-reg-fee-row">
                    <span>{selectedTier.label.toUpperCase()}</span>
                    <b>{isFree ? 'FREE' : `₹${selectedTier.fee}`}</b>
                  </div>
                </div>
              </aside>

              {/* Right CRT Terminal: Auth Gate / Form + QR Payment / Success */}
              <div className="crt-reg-main">
                <p className="crt-reg-eyebrow">
                  {realm.name.toUpperCase()} DIVISION // PORTAL CHECKOUT
                </p>
                <h1 id="reg-event-title" className="crt-reg-title">
                  {event[0]}
                </h1>
                <p className="crt-reg-desc">{event[3] || event[1]}</p>

                {!user ? (
                  <div className="reg-auth-gate">
                    <div className="portal-alert info">
                      Sign in or create an account first so we can email your payment status &amp; deliver your ticket to your account.
                    </div>
                    <AuthModal embedded initialMode="signup" />
                  </div>
                ) : submittedReg ? (
                  <div className="reg-success-state">
                    <div className="success-badge">PAYMENT PROOF SUBMITTED</div>
                    <h4>Verification In Progress</h4>
                    <p>
                      Thank you for registering for <strong>{submittedReg.event_name}</strong> ({submittedReg.tier_label}).
                      We have sent a confirmation email to <strong>{submittedReg.participant_email}</strong> letting you know our organizers will verify your payment shortly.
                    </p>
                    {submittedReg.emailWarning && (
                      <p className="portal-muted">{submittedReg.emailWarning}</p>
                    )}
                    <div className="reg-summary-box">
                      <div>
                        <span>CATEGORY</span>
                        <strong>{submittedReg.tier_label}</strong>
                      </div>
                      <div>
                        <span>AMOUNT</span>
                        <strong>{submittedReg.amount_inr === 0 ? 'FREE' : `₹${submittedReg.amount_inr}`}</strong>
                      </div>
                      <div>
                        <span>STATUS</span>
                        <strong>PENDING VERIFICATION</strong>
                      </div>
                    </div>
                    <div className="reg-success-actions">
                      <a className="portal-primary-btn" href="#/account">
                        VIEW IN MY ACCOUNT →
                      </a>
                      <a className="portal-secondary-btn" href="#/events">
                        BACK TO EVENTS
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="reg-form-layout">
                    {!isConfigured && (
                      <div className="portal-alert warn">
                        Supabase is not configured yet in <code>.env</code>. Follow{' '}
                        <code>supabase/SETUP.md</code> to enable submissions.
                      </div>
                    )}
                    {error && <div className="portal-alert error">{error}</div>}

                    {/* Tier Selector & Price */}
                    <div className="reg-tier-section">
                      <span className="reg-label">* SELECT ENTRY CATEGORY</span>
                      <div className="reg-tier-grid">
                        {pricing.tiers.map((tier, idx) => (
                          <button
                            key={tier.label}
                            type="button"
                            className={`tier-pill ${idx === tierIdx ? 'selected' : ''}`}
                            onClick={() => setTierIdx(idx)}
                          >
                            <span>{tier.label}</span>
                            <strong>{tier.fee === 0 ? 'FREE' : `₹${tier.fee}`}</strong>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="reg-columns">
                      {/* Left: Participant Details */}
                      <div className="portal-form">
                        <label>
                          <span>PARTICIPANT NAME</span>
                          <input
                            type="text"
                            required
                            placeholder="Full name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                          />
                        </label>
                        <label>
                          <span>PHONE / WHATSAPP NUMBER</span>
                          <input
                            type="tel"
                            required
                            placeholder="+91 98XXXXXXXX"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />
                        </label>
                        <label>
                          <span>COLLEGE / INSTITUTION</span>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Guru Nanak Institute of Technology"
                            value={college}
                            onChange={(e) => setCollege(e.target.value)}
                          />
                        </label>
                        {(pricing.needsTeam ||
                          selectedTier.label.toLowerCase().includes('team')) && (
                          <label>
                            <span>TEAM / SQUAD NAME (IF APPLICABLE)</span>
                            <input
                              type="text"
                              placeholder="Your team or squad name"
                              value={teamName}
                              onChange={(e) => setTeamName(e.target.value)}
                            />
                          </label>
                        )}
                        {!isFree && (
                          <label>
                            <span>UPI TRANSACTION ID / UTR (OPTIONAL)</span>
                            <input
                              type="text"
                              placeholder="12-digit UTR or UPI ref for faster verification"
                              value={utr}
                              onChange={(e) => setUtr(e.target.value)}
                            />
                          </label>
                        )}
                      </div>

                      {/* Right: Payment QR & Screenshot Upload */}
                      <div className="reg-payment-panel">
                        <div className="payment-amount-banner">
                          <span>ENTRY FEE TO PAY</span>
                          <strong>{isFree ? 'FREE' : `₹${selectedTier.fee}`}</strong>
                        </div>

                        {!isFree ? (
                          <>
                            <div className="qr-box">
                              {qrDataUrl ? (
                                <img
                                  src={qrDataUrl}
                                  alt={`Scan to pay ₹${selectedTier.fee}`}
                                  className="qr-img"
                                />
                              ) : !staticQrError ? (
                                <img
                                  src={PAYMENT_CONFIG.qrImageUrl}
                                  alt="Organizer UPI Payment QR"
                                  className="qr-img"
                                  onError={() => setStaticQrError(true)}
                                />
                              ) : (
                                <div className="qr-placeholder">
                                  <span>QR PENDING</span>
                                  <small>
                                    Add <code>VITE_UPI_ID</code> in <code>.env</code> or place
                                    your QR image at <code>public/assets/payment-qr.png</code>.
                                  </small>
                                </div>
                              )}
                              <p className="qr-caption">
                                {PAYMENT_CONFIG.upiId
                                  ? `UPI: ${PAYMENT_CONFIG.upiId} · Pay ₹${selectedTier.fee}`
                                  : `Scan via any UPI app (GPay / PhonePe / Paytm) & pay ₹${selectedTier.fee}`}
                              </p>
                            </div>

                            <div className="upload-box">
                              <span className="reg-label">
                                UPLOAD PAYMENT PROOF (SCREENSHOT)
                              </span>
                              <label className="upload-dropzone">
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleFileChange}
                                  className="sr-only"
                                />
                                {previewUrl ? (
                                  <div className="upload-preview">
                                    <img
                                      src={previewUrl}
                                      alt="Payment screenshot preview"
                                    />
                                    <span>{file?.name} — Click to replace</span>
                                  </div>
                                ) : (
                                  <div className="upload-empty">
                                    <strong>+ Select Payment Screenshot</strong>
                                    <span>PNG, JPG or WEBP (Max 5 MB)</span>
                                  </div>
                                )}
                              </label>
                            </div>
                          </>
                        ) : (
                          <div className="portal-alert info">
                            No entry fee is required for <strong>{event[0]}</strong>. Submit
                            your details to enter the organizer approval queue.
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="portal-primary-btn crt-submit-btn"
                      disabled={submitting || !isConfigured}
                    >
                      {submitting
                        ? 'UPLOADING PROOF...'
                        : 'SUBMIT REGISTRATION & PROOF →'}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Bottom CRT Coordinate & TVA Telemetry Bar */}
            <div className="crt-reg-footer" aria-hidden="true">
              <div>
                <span>04.12.2026</span>
                <span>22.69°N \ 88.37°E</span>
                <span>GNIT · KOLKATA</span>
              </div>
              <span className="crt-reg-tva-badge">TVA</span>
            </div>
          </div>

          <span className="tempad-reg-stamp" aria-hidden="true">
            TVA
          </span>
        </div>
      </div>
    </section>
  );
}
