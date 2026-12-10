import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useAuth } from '../context/AuthContext';
import { supabase, PAYMENT_CONFIG } from '../lib/supabaseClient';
import { getEventPricing } from './eventData';
import AuthModal from './AuthModal';
import './PortalPages.css';

export default function RegistrationModal({ event, realm, onClose }) {
  const { user, isConfigured } = useAuth();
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

    QRCode.toDataURL(upiUri, { width: 240, margin: 2, color: { dark: '#06120e', light: '#ffffff' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [event, selectedTier.fee, isFree]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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

      // Trigger submission acknowledgement email (non-blocking if Resend isn't deployed yet)
      let emailWarning = '';
      try {
        const { error: fnErr } = await supabase.functions.invoke('send-registration-email', {
          body: { type: 'submitted', registrationId: inserted.id },
        });
        if (fnErr) emailWarning = 'Note: Email notification pending Edge Function setup.';
      } catch {
        emailWarning = 'Note: Email notification pending Edge Function setup.';
      }

      setSubmittedReg({ ...inserted, emailWarning });
    } catch (err) {
      setError(err?.message || 'Could not submit registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="portal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="register-modal"
        style={{ '--stone': realm.color }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reg-event-title"
      >
        <button className="portal-close" onClick={onClose} aria-label="Close registration">
          &#215;
        </button>

        <p className="portal-eyebrow">
          {realm.name.toUpperCase()} DIVISION / REGISTRATION
        </p>
        <h3 id="reg-event-title">{event[0]}</h3>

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
            {submittedReg.emailWarning && <p className="portal-muted">{submittedReg.emailWarning}</p>}
            <div className="reg-summary-box">
              <div><span>CATEGORY</span><strong>{submittedReg.tier_label}</strong></div>
              <div><span>AMOUNT</span><strong>{submittedReg.amount_inr === 0 ? 'FREE' : `₹${submittedReg.amount_inr}`}</strong></div>
              <div><span>STATUS</span><strong>PENDING VERIFICATION</strong></div>
            </div>
            <div className="reg-success-actions">
              <a
                className="portal-primary-btn"
                href="#/account"
                onClick={onClose}
              >
                VIEW IN MY ACCOUNT →
              </a>
              <button type="button" className="portal-secondary-btn" onClick={onClose}>
                BACK TO EVENTS
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="reg-form-layout">
            {!isConfigured && (
              <div className="portal-alert warn">
                Supabase is not configured yet in <code>.env</code>. Follow <code>supabase/SETUP.md</code> to enable submissions.
              </div>
            )}
            {error && <div className="portal-alert error">{error}</div>}

            {/* Tier Selector & Price */}
            <div className="reg-tier-section">
              <span className="reg-label">SELECT ENTRY CATEGORY</span>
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
                {(pricing.needsTeam || selectedTier.label.toLowerCase().includes('team')) && (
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
                        <img src={qrDataUrl} alt={`Scan to pay ₹${selectedTier.fee}`} className="qr-img" />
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
                            Add <code>VITE_UPI_ID</code> in <code>.env</code> or place your QR image at{' '}
                            <code>public/assets/payment-qr.png</code>.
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
                      <span className="reg-label">UPLOAD PAYMENT PROOF (SCREENSHOT)</span>
                      <label className="upload-dropzone">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                        {previewUrl ? (
                          <div className="upload-preview">
                            <img src={previewUrl} alt="Payment screenshot preview" />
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
                    No entry fee is required for <strong>{event[0]}</strong>. Submit your details to enter the organizer approval queue.
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="portal-primary-btn"
              disabled={submitting || !isConfigured}
            >
              {submitting ? 'UPLOADING PROOF...' : 'SUBMIT REGISTRATION & PROOF →'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
