import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './PortalPages.css';

export default function AuthModal({ onClose, onSuccess, initialMode = 'signin', embedded = false }) {
  const { signIn, signUp, isConfigured } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      if (mode === 'signup') {
        const res = await signUp({ email: email.trim(), password, fullName: fullName.trim() });
        if (!res?.session) {
          setNotice('Account created! Check your inbox to confirm your email, then sign in.');
          setMode('signin');
          setBusy(false);
          return;
        }
      } else {
        await signIn({ email: email.trim(), password });
      }
      onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const card = (
    <div className={embedded ? 'auth-card embedded' : 'auth-card'} role={embedded ? undefined : 'dialog'} aria-modal={embedded ? undefined : 'true'}>
      {onClose && !embedded && (
        <button className="portal-close" onClick={onClose} aria-label="Close authentication">
          &#215;
        </button>
      )}
      <p className="portal-eyebrow">TVA VARIANT ACCESS</p>
      <h3>{mode === 'signup' ? 'Create Your Account' : 'Sign In to Tesseract'}</h3>
      <p className="portal-subtext">
        {mode === 'signup'
          ? 'Sign up so your payment verification emails and digital tickets are linked to your account.'
          : 'Sign in with your participant or organizer email.'}
      </p>

      {!isConfigured && (
        <div className="portal-alert warn">
          Supabase keys are not configured yet in <code>.env</code>. See <code>supabase/SETUP.md</code> to connect Auth, Storage &amp; Resend Email.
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
            setError('');
          }}
        >
          SIGN IN
        </button>
        <button
          type="button"
          className={mode === 'signup' ? 'active' : ''}
          onClick={() => {
            setMode('signup');
            setError('');
          }}
        >
          SIGN UP
        </button>
      </div>

      <form onSubmit={handleSubmit} className="portal-form">
        {mode === 'signup' && (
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
        <button type="submit" className="portal-primary-btn" disabled={busy || !isConfigured}>
          {busy ? 'PROCESSING...' : mode === 'signup' ? 'CREATE ACCOUNT →' : 'SIGN IN →'}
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
