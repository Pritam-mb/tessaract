import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import './PortalPages.css';

export default function AuthModal({ onClose, onSuccess, initialMode = 'signin', embedded = false }) {
  const { signIn, isConfigured } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [otpStep, setOtpStep] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function requestOtp() {
    if (!supabase) return;
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const { data, error: fnErr } = await supabase.functions.invoke('send-registration-email', {
        body: { type: 'send_otp', email: email.trim() },
      });
      if (fnErr || data?.error) {
        let errMsg = data?.error || fnErr?.message || 'Could not send OTP email.';
        if (fnErr?.context && typeof fnErr.context.json === 'function') {
          const parsed = await fnErr.context.json().catch(() => null);
          if (parsed?.error) errMsg = parsed.error;
        }
        throw new Error(errMsg);
      }
      setOtpStep(true);
      setOtp('');
      setNotice(`3-digit OTP sent to ${email.trim()}. Check your inbox and paste it below.`);
    } catch (err) {
      setError(err?.message || 'Failed to send OTP. Check Edge Function secrets.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'signin') {
      setBusy(true);
      try {
        await signIn({ email: email.trim(), password });
        onSuccess?.();
        onClose?.();
      } catch (err) {
        setError(err?.message || 'Authentication failed. Please try again.');
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!otpStep) {
      await requestOtp();
      return;
    }

    setBusy(true);
    try {
      const { data, error: fnErr } = await supabase.functions.invoke('send-registration-email', {
        body: {
          type: 'verify_otp',
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          otp: otp.trim(),
        },
      });
      if (fnErr || data?.error) {
        let errMsg = data?.error || fnErr?.message || 'OTP verification failed.';
        if (fnErr?.context && typeof fnErr.context.json === 'function') {
          const parsed = await fnErr.context.json().catch(() => null);
          if (parsed?.error) errMsg = parsed.error;
        }
        throw new Error(errMsg);
      }

      await signIn({ email: email.trim(), password });
      onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Verification failed. Please check your OTP.');
    } finally {
      setBusy(false);
    }
  }

  const card = (
    <div
      className={embedded ? 'auth-card embedded' : 'auth-card'}
      role={embedded ? undefined : 'dialog'}
      aria-modal={embedded ? undefined : 'true'}
    >
      {onClose && !embedded && (
        <button className="portal-close" onClick={onClose} aria-label="Close authentication">
          &#215;
        </button>
      )}
      <p className="portal-eyebrow">TVA VARIANT ACCESS</p>
      <h3>
        {mode === 'signin'
          ? 'Sign In to Tesseract'
          : otpStep
          ? 'Verify Email OTP'
          : 'Create Your Account'}
      </h3>
      <p className="portal-subtext">
        {mode === 'signin'
          ? 'Sign in with your participant or organizer email.'
          : otpStep
          ? 'Paste the 3-digit verification code sent from meta.check.in@gmail.com.'
          : 'We will email a 3-digit OTP to verify your address before activating your account.'}
      </p>

      {!isConfigured && (
        <div className="portal-alert warn">
          Supabase keys are not configured yet in <code>.env</code>. See{' '}
          <code>supabase/SETUP.md</code> to connect Auth, Storage &amp; Email.
        </div>
      )}

      {error && <div className="portal-alert error">{error}</div>}
      {notice && <div className="portal-alert success">{notice}</div>}

      <div className="auth-switch" role="tablist">
        <button
          type="button"
          className={mode === 'signin' ? 'active' : ''}
          onClick={() => {
            setMode('signin');
            setOtpStep(false);
            setError('');
            setNotice('');
          }}
        >
          SIGN IN
        </button>
        <button
          type="button"
          className={mode === 'signup' ? 'active' : ''}
          onClick={() => {
            setMode('signup');
            setOtpStep(false);
            setError('');
            setNotice('');
          }}
        >
          SIGN UP
        </button>
      </div>

      <form onSubmit={handleSubmit} className="portal-form">
        {mode === 'signup' && !otpStep && (
          <label>
            <span>FULL NAME</span>
            <input
              type="text"
              required
              placeholder="Your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </label>
        )}

        {!otpStep && (
          <>
            <label>
              <span>EMAIL ADDRESS</span>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              <span>PASSWORD</span>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          </>
        )}

        {mode === 'signup' && otpStep && (
          <>
            <label>
              <span>3-DIGIT EMAIL OTP</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{3}"
                maxLength={3}
                required
                autoFocus
                placeholder="e.g. 482"
                className="otp-input"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 3))}
              />
            </label>
            <div className="otp-helper-row">
              <button
                type="button"
                className="portal-secondary-btn"
                disabled={busy}
                onClick={requestOtp}
              >
                RESEND OTP
              </button>
              <button
                type="button"
                className="portal-secondary-btn"
                disabled={busy}
                onClick={() => {
                  setOtpStep(false);
                  setError('');
                  setNotice('');
                }}
              >
                CHANGE EMAIL
              </button>
            </div>
          </>
        )}

        <button type="submit" className="portal-primary-btn" disabled={busy || !isConfigured}>
          {busy
            ? 'PROCESSING...'
            : mode === 'signin'
            ? 'SIGN IN →'
            : otpStep
            ? 'VERIFY OTP & CREATE ACCOUNT →'
            : 'SEND 3-DIGIT OTP →'}
        </button>
      </form>
    </div>
  );

  if (embedded) return card;

  return (
    <div
      className="portal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      {card}
    </div>
  );
}
