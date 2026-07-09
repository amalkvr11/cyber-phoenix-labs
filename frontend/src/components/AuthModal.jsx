import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Eye, EyeOff, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { apiPost } from '../config/api';

const COLORS = {
  canvas: '#010102',
  surface: '#0f1011',
  surfaceElevated: '#151618',
  accent: '#5e6ad2',
  accentHover: '#6b78e0',
  hairline: '#23252a',
  hairlineLight: '#2a2c32',
  textPrimary: '#ffffff',
  textSecondary: '#a0a0b0',
  textMuted: '#6b6b7b',
  error: '#ef4444',
  success: '#22c55e',
  lime: '#c2ef4e',
};

const FONTS = {
  display: "'Linear Display', -apple-system, system-ui, sans-serif",
  body: "'Linear Text', -apple-system, system-ui, sans-serif",
};

function useAuthModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      if (e.detail === 'open') setIsOpen(true);
    };
    window.addEventListener('auth-modal', handler);
    return () => window.removeEventListener('auth-modal', handler);
  }, []);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return { isOpen, open, close };
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{ fontFamily: FONTS.body }}
      className={`relative px-6 py-2.5 text-sm font-semibold transition-colors duration-200 rounded-lg ${
        active
          ? 'text-white'
          : 'text-[#6b6b7b] hover:text-[#a0a0b0]'
      }`}
    >
      {active && (
        <motion.div
          layoutId="authTab"
          className="absolute inset-0 rounded-lg"
          style={{ backgroundColor: COLORS.accent }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
}

function InputField({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  icon: Icon,
  required = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <label
        style={{ fontFamily: FONTS.body }}
        className="block text-xs font-medium text-[#a0a0b0] tracking-wide uppercase"
      >
        {label}
        {required && <span className="text-[#ef4444] ml-0.5">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b6b7b]" />
        )}
        <input
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          style={{
            fontFamily: FONTS.body,
            backgroundColor: COLORS.surfaceElevated,
            borderColor: error ? COLORS.error : COLORS.hairline,
          }}
          className={`w-full text-sm text-white placeholder-[#4a4a55] rounded-md px-3 py-2.5 border outline-none transition-all duration-200 focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2]/30 ${
            Icon ? 'pl-10' : ''
          } ${isPassword ? 'pr-10' : ''}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b6b7b] hover:text-[#a0a0b0] transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        )}
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontFamily: FONTS.body }}
          className="text-xs text-[#ef4444] flex items-center gap-1"
        >
          <AlertCircle className="w-3 h-3" />
          {error}
        </motion.p>
      )}
    </div>
  );
}

function LoginForm({ onSuccess, onForgotPassword }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiPost('/api/auth/login', { email, password });
      if (data?.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user ?? {}));
        onSuccess?.(data);
      } else {
        setError('Invalid response from server');
      }
    } catch (err) {
      setError(err?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <InputField
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        required
      />
      <InputField
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        required
      />

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="w-3.5 h-3.5 rounded border-[#23252a] bg-[#151618] text-[#5e6ad2] focus:ring-[#5e6ad2]/30"
          />
          <span
            style={{ fontFamily: FONTS.body }}
            className="text-xs text-[#6b6b7b]"
          >
            Remember me
          </span>
        </label>
        <button
          type="button"
          onClick={onForgotPassword}
          style={{ fontFamily: FONTS.body }}
          className="text-xs text-[#5e6ad2] hover:text-[#6b78e0] transition-colors"
        >
          Forgot password?
        </button>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 p-3 rounded-md bg-[#ef4444]/10 border border-[#ef4444]/20"
        >
          <AlertCircle className="w-4 h-4 text-[#ef4444] shrink-0" />
          <p
            style={{ fontFamily: FONTS.body }}
            className="text-xs text-[#ef4444]"
          >
            {error}
          </p>
        </motion.div>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          fontFamily: FONTS.body,
          backgroundColor: COLORS.accent,
        }}
        className="w-full py-2.5 px-4 rounded-lg text-white text-sm font-semibold hover:bg-[#6b78e0] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Signing in...
          </>
        ) : (
          'Sign In'
        )}
      </button>
    </form>
  );
}

function SignupForm({ onSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    try {
      const data = await apiPost('/api/auth/register', {
        name,
        email,
        password,
      });
      if (data?.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user ?? {}));
        onSuccess?.(data);
      } else {
        setError('Invalid response from server');
      }
    } catch (err) {
      setError(err?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <InputField
        label="Full Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="John Doe"
        required
      />
      <InputField
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        required
      />
      <InputField
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Min. 8 characters"
        required
      />
      <InputField
        label="Confirm Password"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="••••••••"
        required
      />

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 p-3 rounded-md bg-[#ef4444]/10 border border-[#ef4444]/20"
        >
          <AlertCircle className="w-4 h-4 text-[#ef4444] shrink-0" />
          <p
            style={{ fontFamily: FONTS.body }}
            className="text-xs text-[#ef4444]"
          >
            {error}
          </p>
        </motion.div>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          fontFamily: FONTS.body,
          backgroundColor: COLORS.accent,
        }}
        className="w-full py-2.5 px-4 rounded-lg text-white text-sm font-semibold hover:bg-[#6b78e0] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Creating account...
          </>
        ) : (
          'Create Account'
        )}
      </button>
    </form>
  );
}

function ForgotPasswordForm({ onBack }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await apiPost('/api/auth/forgot-password', { email });
      setSuccess(true);
    } catch (err) {
      setError(err?.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8 space-y-4"
      >
        <div className="w-12 h-12 rounded-full bg-[#22c55e]/10 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6 text-[#22c55e]" />
        </div>
        <div className="space-y-1">
          <h3
            style={{ fontFamily: FONTS.display }}
            className="text-lg font-semibold text-white"
          >
            Check your email
          </h3>
          <p
            style={{ fontFamily: FONTS.body }}
            className="text-sm text-[#a0a0b0]"
          >
            We sent a password reset link to {email}
          </p>
        </div>
        <button
          onClick={onBack}
          style={{ fontFamily: FONTS.body }}
          className="text-sm text-[#5e6ad2] hover:text-[#6b78e0] transition-colors"
        >
          Back to sign in
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <h3
          style={{ fontFamily: FONTS.display }}
          className="text-lg font-semibold text-white mb-1"
        >
          Reset Password
        </h3>
        <p
          style={{ fontFamily: FONTS.body }}
          className="text-sm text-[#a0a0b0]"
        >
          Enter your email and we'll send you a reset link
        </p>
      </div>

      <InputField
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        required
      />

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 p-3 rounded-md bg-[#ef4444]/10 border border-[#ef4444]/20"
        >
          <AlertCircle className="w-4 h-4 text-[#ef4444] shrink-0" />
          <p
            style={{ fontFamily: FONTS.body }}
            className="text-xs text-[#ef4444]"
          >
            {error}
          </p>
        </motion.div>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          fontFamily: FONTS.body,
          backgroundColor: COLORS.accent,
        }}
        className="w-full py-2.5 px-4 rounded-lg text-white text-sm font-semibold hover:bg-[#6b78e0] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending...
          </>
        ) : (
          'Send Reset Link'
        )}
      </button>

      <button
        type="button"
        onClick={onBack}
        style={{ fontFamily: FONTS.body }}
        className="w-full text-sm text-[#6b6b7b] hover:text-[#a0a0b0] transition-colors"
      >
        Back to sign in
      </button>
    </form>
  );
}

export default function AuthModal() {
  const { isOpen, close } = useAuthModal();
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [authSuccess, setAuthSuccess] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setMode('login');
      setAuthSuccess(false);
    }
  }, [isOpen]);

  const handleSuccess = () => {
    setAuthSuccess(true);
    setTimeout(() => {
      close();
      window.dispatchEvent(new CustomEvent('auth-success'));
    }, 800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={close}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(12px) saturate(120%)' }}
          />
          {/* Scanline overlay */}
          <div className="absolute inset-0 pointer-events-none" style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.07) 2px, rgba(0,0,0,0.07) 4px)',
            opacity: 0.4,
          }} />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 24 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border overflow-hidden"
            style={{
              backgroundColor: COLORS.surface,
              borderColor: 'rgba(94,106,210,0.35)',
              boxShadow: '0 0 0 1px rgba(94,106,210,0.12), 0 32px 64px rgba(0,0,0,0.6), 0 0 80px rgba(94,106,210,0.12)',
            }}
          >
            {/* Top glow line */}
            <div className="absolute top-0 left-0 right-0 h-px"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(94,106,210,0.7), transparent)' }} />
            {/* Close button */}
            <button
              onClick={close}
              className="absolute top-4 right-4 z-10 p-1.5 rounded-lg text-[#6b6b7b] hover:text-white hover:bg-[#23252a] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="px-8 pt-8 pb-6 text-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{
                  background: 'linear-gradient(135deg, rgba(94,106,210,0.2) 0%, rgba(130,143,255,0.1) 100%)',
                  border: '1px solid rgba(94,106,210,0.4)',
                  boxShadow: '0 0 24px rgba(94,106,210,0.25)',
                }}
              >
                <Shield className="w-7 h-7 text-[#828fff]" />
              </motion.div>
              <h2
                style={{ fontFamily: FONTS.display }}
                className="text-xl font-bold text-white tracking-tight"
              >
                {mode === 'forgot'
                  ? 'Reset Password'
                  : authSuccess
                  ? 'Welcome Back'
                  : 'IDS Enterprise Security'}
              </h2>
              <p
                style={{ fontFamily: FONTS.body }}
                className="text-sm text-[#6b6b7b] mt-1"
              >
                {mode === 'forgot'
                  ? 'Recover your account access'
                  : authSuccess
                  ? 'Redirecting to dashboard...'
                  : 'Secure access to your security dashboard'}
              </p>
            </div>

            {/* Success state */}
            {authSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="px-8 pb-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-[#22c55e]/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-[#22c55e]" />
                </div>
                <motion.div
                  className="w-full h-1 bg-[#23252a] rounded-full overflow-hidden mt-4"
                >
                  <motion.div
                    className="h-full bg-[#5e6ad2] rounded-full"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </motion.div>
              </motion.div>
            ) : (
              <>
                {/* Tabs - only show for login/signup */}
                {mode !== 'forgot' && (
                  <div className="px-8 mb-6">
                    <div
                      className="flex p-1 rounded-xl"
                      style={{ backgroundColor: COLORS.surfaceElevated }}
                    >
                      <TabButton
                        active={mode === 'login'}
                        onClick={() => setMode('login')}
                      >
                        Sign In
                      </TabButton>
                      <TabButton
                        active={mode === 'signup'}
                        onClick={() => setMode('signup')}
                      >
                        Sign Up
                      </TabButton>
                    </div>
                  </div>
                )}

                {/* Form */}
                <div className="px-8 pb-8">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={mode}
                      initial={{ opacity: 0, x: mode === 'forgot' ? 0 : 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      {mode === 'login' && (
                        <LoginForm
                          onSuccess={handleSuccess}
                          onForgotPassword={() => setMode('forgot')}
                        />
                      )}
                      {mode === 'signup' && (
                        <SignupForm onSuccess={handleSuccess} />
                      )}
                      {mode === 'forgot' && (
                        <ForgotPasswordForm onBack={() => setMode('login')} />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
