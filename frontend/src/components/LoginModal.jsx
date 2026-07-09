import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, ArrowLeft, Loader2 } from 'lucide-react';
import { apiPost } from '../config/api';

const COLORS = {
  canvas: '#010102',
  surface1: '#0f1011',
  surface2: '#141516',
  surface3: '#18191a',
  primary: '#5e6ad2',
  primaryHover: '#828fff',
  primaryFocus: '#5e69d1',
  ink: '#f7f8f8',
  inkMuted: '#d0d6e0',
  inkSubtle: '#8a8f98',
  inkTertiary: '#62666d',
  hairline: '#23252a',
  hairlineStrong: '#34343a',
  success: '#27a644',
};

const TYPOGRAPHY = {
  display: { fontFamily: 'Linear Display, SF Pro Display, -apple-system, sans-serif' },
  body: { fontFamily: 'Linear Text, Inter, Helvetica, Arial, sans-serif' },
};

function useCountdown(initial, active) {
  const [count, setCount] = useState(initial);
  useEffect(() => {
    if (!active) { setCount(initial); return; }
    setCount(initial);
    const id = setInterval(() => {
      setCount((c) => { if (c <= 1) { clearInterval(id); return 0; } return c - 1; });
    }, 1000);
    return () => clearInterval(id);
  }, [active, initial]);
  return count;
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [view, setView] = useState('login'); // login | forgot | mfa
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [faceImage, setFaceImage] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const mfaCountdown = useCountdown(60, view === 'mfa');

  useEffect(() => {
    if (isOpen) {
      setView('login');
      setEmail('');
      setPassword('');
      setMfaCode('');
      setFaceImage(null);
      setError('');
      setLoading(false);
      setResetSent(false);
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') handleClose(); };
    if (isOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, handleClose]);

  const validateEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) { setError('Please enter both email and password.'); return; }
    if (!validateEmail(email)) { setError('Please enter a valid email address.'); return; }
    try {
      setLoading(true);
      const data = await apiPost('/api/auth/login', { email: email.trim(), password });
      if (data?.requiresMfa || data?.requiresFaceMfa) {
        setView('mfa');
        return;
      }
      if (data?.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user ?? {}));
        if (onLoginSuccess) onLoginSuccess(data);
        onClose();
      } else {
        setError('Unexpected response from server.');
      }
    } catch (err) {
      setError(err?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!mfaCode.trim() && !faceImage) { setError('Please provide MFA code or face capture.'); return; }
    try {
      setLoading(true);
      const payload = { email: email.trim(), mfaCode: mfaCode.trim() || undefined, faceImage: faceImage || undefined };
      const data = await apiPost('/api/auth/mfa/verify', payload);
      if (data?.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user ?? {}));
        if (onLoginSuccess) onLoginSuccess(data);
        onClose();
      } else {
        setError('MFA verification failed.');
      }
    } catch (err) {
      setError(err?.message || 'MFA verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendMfa = async () => {
    setError('');
    try {
      setLoading(true);
      await apiPost('/api/auth/mfa/resend', { email: email.trim() });
    } catch (err) {
      setError(err?.message || 'Could not resend code.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) { setError('Please enter your email address.'); return; }
    if (!validateEmail(email)) { setError('Please enter a valid email address.'); return; }
    try {
      setLoading(true);
      await apiPost('/api/auth/forgot-password', { email: email.trim() });
      setResetSent(true);
    } catch (err) {
      setError(err?.message || 'Failed to send reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFaceCapture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // Draw a simulated face capture frame
    ctx.fillStyle = COLORS.surface2;
    ctx.fillRect(0, 0, 320, 240);
    ctx.strokeStyle = COLORS.primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(80, 40, 160, 160);
    ctx.fillStyle = COLORS.inkSubtle;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Face capture simulated', 160, 130);
    const dataUrl = canvas.toDataURL('image/jpeg');
    setFaceImage(dataUrl);
  };

  const inputClass =
    'w-full rounded-md px-3 py-2 text-sm outline-none transition-colors duration-200 border';
  const inputStyle = {
    backgroundColor: COLORS.surface1,
    color: COLORS.ink,
    borderColor: COLORS.hairline,
    fontFamily: TYPOGRAPHY.body.fontFamily,
  };

  const btnPrimaryClass =
    'w-full rounded-md px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 flex items-center justify-center gap-2';
  const btnPrimaryStyle = {
    backgroundColor: COLORS.primary,
    fontFamily: TYPOGRAPHY.body.fontFamily,
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-md overflow-hidden border"
            style={{
              backgroundColor: COLORS.surface1,
              borderColor: COLORS.hairline,
              borderRadius: '16px',
              fontFamily: TYPOGRAPHY.body.fontFamily,
            }}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4">
              <div className="flex items-center gap-2">
                {view !== 'login' && (
                  <button
                    onClick={() => { setView('login'); setError(''); }}
                    className="mr-1 rounded-md p-1 transition-colors hover:bg-white/5"
                    aria-label="Back"
                  >
                    <ArrowLeft size={16} style={{ color: COLORS.inkSubtle }} />
                  </button>
                )}
                <Shield size={18} style={{ color: COLORS.primary }} />
                <span
                  className="text-base font-semibold"
                  style={{ color: COLORS.ink, fontFamily: TYPOGRAPHY.display.fontFamily }}
                >
                  {view === 'login' && 'Sign In'}
                  {view === 'forgot' && 'Reset Password'}
                  {view === 'mfa' && 'Two-Factor Auth'}
                </span>
              </div>
              <button
                onClick={handleClose}
                className="rounded-md p-1 transition-colors hover:bg-white/5"
                aria-label="Close"
              >
                <X size={16} style={{ color: COLORS.inkSubtle }} />
              </button>
            </div>

            {/* Body */}
            <div className="px-6 pb-6">
              <AnimatePresence mode="wait">
                {view === 'login' && (
                  <motion.form
                    key="login"
                    onSubmit={handleLogin}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="mb-4">
                      <label
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wide"
                        style={{ color: COLORS.inkSubtle, fontFamily: TYPOGRAPHY.body.fontFamily }}
                      >
                        Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className={inputClass}
                        style={inputStyle}
                        disabled={loading}
                        autoFocus
                      />
                    </div>
                    <div className="mb-4">
                      <label
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wide"
                        style={{ color: COLORS.inkSubtle, fontFamily: TYPOGRAPHY.body.fontFamily }}
                      >
                        Password
                      </label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className={inputClass}
                        style={inputStyle}
                        disabled={loading}
                      />
                    </div>

                    <div className="mb-5 flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 rounded border"
                          style={{ accentColor: COLORS.primary, borderColor: COLORS.hairline }}
                        />
                        <span className="text-xs" style={{ color: COLORS.inkSubtle }}>
                          Remember me
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => { setView('forgot'); setError(''); }}
                        className="text-xs font-medium transition-colors hover:underline"
                        style={{ color: COLORS.primary }}
                      >
                        Forgot password?
                      </button>
                    </div>

                    {error && (
                      <motion.div
                        className="mb-4 rounded-md px-3 py-2 text-xs"
                        style={{ backgroundColor: 'rgba(220,38,38,0.12)', color: '#fca5a5' }}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        {error}
                      </motion.div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className={btnPrimaryClass}
                      style={{
                        ...btnPrimaryStyle,
                        opacity: loading ? 0.7 : 1,
                        cursor: loading ? 'not-allowed' : 'pointer',
                      }}
                      onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = COLORS.primaryHover; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.primary; }}
                    >
                      {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                      {loading ? 'Signing in…' : 'Sign In'}
                    </button>
                  </motion.form>
                )}

                {view === 'forgot' && (
                  <motion.form
                    key="forgot"
                    onSubmit={handleForgot}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {!resetSent ? (
                      <>
                        <p className="mb-4 text-sm" style={{ color: COLORS.inkMuted }}>
                          Enter your email and we’ll send you a reset link.
                        </p>
                        <div className="mb-4">
                          <label
                            className="mb-1.5 block text-xs font-medium uppercase tracking-wide"
                            style={{ color: COLORS.inkSubtle }}
                          >
                            Email
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@company.com"
                            className={inputClass}
                            style={inputStyle}
                            disabled={loading}
                            autoFocus
                          />
                        </div>
                        {error && (
                          <motion.div
                            className="mb-4 rounded-md px-3 py-2 text-xs"
                            style={{ backgroundColor: 'rgba(220,38,38,0.12)', color: '#fca5a5' }}
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                          >
                            {error}
                          </motion.div>
                        )}
                        <button
                          type="submit"
                          disabled={loading}
                          className={btnPrimaryClass}
                          style={{
                            ...btnPrimaryStyle,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? 'not-allowed' : 'pointer',
                          }}
                          onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = COLORS.primaryHover; }}
                          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.primary; }}
                        >
                          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                          {loading ? 'Sending…' : 'Send Reset Link'}
                        </button>
                      </>
                    ) : (
                      <motion.div
                        className="rounded-md px-4 py-6 text-center"
                        style={{ backgroundColor: COLORS.surface2, border: `1px solid ${COLORS.hairline}` }}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                      >
                        <div
                          className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full"
                          style={{ backgroundColor: 'rgba(39,166,68,0.15)' }}
                        >
                          <Shield size={18} style={{ color: COLORS.success }} />
                        </div>
                        <p className="text-sm font-medium" style={{ color: COLORS.ink }}>
                          Check your inbox
                        </p>
                        <p className="mt-1 text-xs" style={{ color: COLORS.inkSubtle }}>
                          If an account exists, a reset link was sent.
                        </p>
                        <button
                          type="button"
                          onClick={() => { setView('login'); setResetSent(false); setError(''); }}
                          className="mt-4 text-xs font-medium transition-colors hover:underline"
                          style={{ color: COLORS.primary }}
                        >
                          Back to sign in
                        </button>
                      </motion.div>
                    )}
                  </motion.form>
                )}

                {view === 'mfa' && (
                  <motion.form
                    key="mfa"
                    onSubmit={handleMfaSubmit}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="mb-4 text-sm" style={{ color: COLORS.inkMuted }}>
                      Complete two-factor authentication to continue.
                    </p>

                    <div className="mb-4">
                      <label
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wide"
                        style={{ color: COLORS.inkSubtle }}
                      >
                        MFA Code
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={mfaCode}
                        onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="000000"
                        className={inputClass}
                        style={inputStyle}
                        disabled={loading}
                        autoFocus
                      />
                    </div>

                    {/* Face MFA */}
                    <div className="mb-4">
                      <label
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wide"
                        style={{ color: COLORS.inkSubtle }}
                      >
                        Face MFA
                      </label>
                      <div
                        className="flex items-center gap-3 rounded-md border px-3 py-2"
                        style={{ backgroundColor: COLORS.surface2, borderColor: COLORS.hairline }}
                      >
                        {faceImage ? (
                          <img
                            src={faceImage}
                            alt="Face capture"
                            className="h-12 w-12 rounded-md object-cover"
                          />
                        ) : (
                          <div
                            className="flex h-12 w-12 items-center justify-center rounded-md"
                            style={{ backgroundColor: COLORS.surface3 }}
                          >
                            <Shield size={18} style={{ color: COLORS.inkTertiary }} />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="text-xs" style={{ color: COLORS.inkMuted }}>
                            {faceImage ? 'Face captured' : 'Capture your face to verify'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleFaceCapture}
                          disabled={loading}
                          className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                          style={{
                            backgroundColor: COLORS.surface3,
                            color: COLORS.ink,
                            border: `1px solid ${COLORS.hairline}`,
                          }}
                        >
                          {faceImage ? 'Recapture' : 'Capture'}
                        </button>
                      </div>
                    </div>

                    <div className="mb-4 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={handleResendMfa}
                        disabled={loading || mfaCountdown > 0}
                        className="text-xs font-medium transition-colors disabled:opacity-40"
                        style={{ color: COLORS.primary }}
                      >
                        {mfaCountdown > 0 ? `Resend in ${mfaCountdown}s` : 'Resend code'}
                      </button>
                    </div>

                    {error && (
                      <motion.div
                        className="mb-4 rounded-md px-3 py-2 text-xs"
                        style={{ backgroundColor: 'rgba(220,38,38,0.12)', color: '#fca5a5' }}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        {error}
                      </motion.div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className={btnPrimaryClass}
                      style={{
                        ...btnPrimaryStyle,
                        opacity: loading ? 0.7 : 1,
                        cursor: loading ? 'not-allowed' : 'pointer',
                      }}
                      onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = COLORS.primaryHover; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = COLORS.primary; }}
                    >
                      {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                      {loading ? 'Verifying…' : 'Verify'}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
