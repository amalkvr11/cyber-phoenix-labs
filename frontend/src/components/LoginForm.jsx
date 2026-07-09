import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, EyeOff, AlertCircle, Loader2, Lock, Mail } from 'lucide-react';

const LoginForm = ({ onSubmit, loading, error, onForgotPassword, onMFARequired }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!email.trim() || !password.trim()) return;
      onSubmit?.({ email: email.trim(), password });
    },
    [email, password, onSubmit]
  );

  const handleMFA = useCallback(() => {
    onMFARequired?.();
  }, [onMFARequired]);

  const handleForgot = useCallback(() => {
    onForgotPassword?.();
  }, [onForgotPassword]);

  const isValid = email.trim().length > 0 && password.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="w-full max-w-[420px] mx-auto"
    >
      {/* Branding */}
      <div className="flex items-center gap-3 mb-8">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: '#5e6ad2' }}
        >
          <Shield className="w-5 h-5 text-white" />
        </motion.div>
        <div>
          <h1
            className="text-xl font-bold tracking-tight"
            style={{
              fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
              color: '#ffffff',
            }}
          >
            IDS Enterprise
          </h1>
          <p
            className="text-sm"
            style={{
              fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
              color: '#bdb8c0',
            }}
          >
            Security Dashboard
          </p>
        </div>
      </div>

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4 }}
        className="mb-6"
      >
        <h2
          className="text-2xl font-semibold tracking-tight mb-1"
          style={{
            fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
            color: '#ffffff',
          }}
        >
          Sign in
        </h2>
        <p
          className="text-sm"
          style={{
            fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
            color: '#bdb8c0',
          }}
        >
          Enter your credentials to access the dashboard
        </p>
      </motion.div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.25 }}
            className="flex items-start gap-2.5 rounded-lg px-3.5 py-2.5"
            style={{ backgroundColor: 'rgba(250,127,170,0.12)', border: '1px solid rgba(250,127,170,0.25)' }}
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: '#fa7faa' }} />
            <p
              className="text-sm leading-relaxed"
              style={{
                fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
                color: '#fa7faa',
              }}
            >
              {error}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.35 }}
        >
          <label
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{
              fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
              color: '#bdb8c0',
              letterSpacing: '0.08em',
            }}
          >
            Email
          </label>
          <div className="relative">
            <Mail
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
              style={{ color: focusedField === 'email' ? '#5e6ad2' : '#3f3849' }}
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              placeholder="you@company.com"
              autoComplete="email"
              required
              className="w-full rounded-md pl-10 pr-3 py-2.5 text-sm outline-none transition-all duration-200"
              style={{
                fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
                backgroundColor: '#0f1011',
                color: '#ffffff',
                border: `1.5px solid ${focusedField === 'email' ? '#5e6ad2' : '#23252a'}`,
              }}
            />
          </div>
        </motion.div>

        {/* Password */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.35 }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <label
              className="text-xs font-semibold uppercase tracking-wider"
              style={{
                fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
                color: '#bdb8c0',
                letterSpacing: '0.08em',
              }}
            >
              Password
            </label>
            <button
              type="button"
              onClick={handleForgot}
              className="text-xs font-medium transition-colors duration-200 hover:underline"
              style={{
                fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
                color: '#5e6ad2',
              }}
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
              style={{ color: focusedField === 'password' ? '#5e6ad2' : '#3f3849' }}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              className="w-full rounded-md pl-10 pr-10 py-2.5 text-sm outline-none transition-all duration-200"
              style={{
                fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
                backgroundColor: '#0f1011',
                color: '#ffffff',
                border: `1.5px solid ${focusedField === 'password' ? '#5e6ad2' : '#23252a'}`,
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200"
              style={{ color: '#3f3849' }}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </motion.div>

        {/* Submit */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.35 }}
        >
          <motion.button
            type="submit"
            disabled={loading || !isValid}
            whileHover={!loading && isValid ? { scale: 1.01 } : {}}
            whileTap={!loading && isValid ? { scale: 0.98 } : {}}
            className="w-full rounded-md py-2.5 px-4 text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 disabled:cursor-not-allowed"
            style={{
              fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
              backgroundColor: loading || !isValid ? '#23252a' : '#5e6ad2',
              color: loading || !isValid ? '#3f3849' : '#ffffff',
              letterSpacing: '0.2px',
            }}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <span>Sign in</span>
            )}
          </motion.button>
        </motion.div>

        {/* MFA option */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.35 }}
          className="pt-2"
        >
          <button
            type="button"
            onClick={handleMFA}
            className="w-full text-center text-xs font-medium transition-colors duration-200 hover:underline"
            style={{
              fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
              color: '#5e6ad2',
            }}
          >
            Sign in with face recognition
          </button>
        </motion.div>
      </form>
    </motion.div>
  );
};

export default LoginForm;
