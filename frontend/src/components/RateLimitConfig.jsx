import React from 'react';
import { motion } from 'framer-motion';
import { Shield, AlertTriangle, Save, Gauge } from 'lucide-react';

export default function RateLimitConfig({
  enabled = false,
  rate = 60,
  onChange,
  onSave,
  saving = false,
  error = null,
}) {
  const handleToggle = () => {
    onChange?.({ enabled: !enabled, rate });
  };

  const handleRateChange = (e) => {
    const value = parseInt(e.target.value, 10);
    onChange?.({ enabled, rate: isNaN(value) ? 0 : Math.max(0, value) });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="w-full rounded-[14px] border border-[#23252a] bg-[#0f1011] p-6 shadow-[0_2px_24px_#000A,0_0px_2px_#5e6ad22f]"
      style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-10 h-10 rounded-[10px] bg-[#1f1633] border border-[#362d59]">
          <Gauge className="w-5 h-5 text-[#5e6ad2]" />
        </div>
        <div>
          <h3
            className="text-[20px] font-semibold leading-[1.25] tracking-[-0.01em] text-white"
            style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
          >
            Rate Limiting
          </h3>
          <p
            className="text-[14px] leading-[1.43] text-[#bdb8c0] mt-0.5"
            style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
          >
            Control request throttling thresholds
          </p>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="flex items-start gap-2.5 rounded-[8px] bg-[#1f1633] border border-[#362d59] px-4 py-3 mb-5"
        >
          <AlertTriangle className="w-4 h-4 text-[#fa7faa] mt-0.5 shrink-0" />
          <p
            className="text-[14px] leading-[1.43] text-[#fa7faa]"
            style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
          >
            {error}
          </p>
        </motion.div>
      )}

      {/* Toggle Row */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <Shield className="w-4 h-4 text-[#5e6ad2]" />
          <span
            className="text-[15px] font-medium leading-[1.4] text-white"
            style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
          >
            Enable Rate Limiting
          </span>
        </div>
        <button
          type="button"
          onClick={handleToggle}
          className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9dc1f5]"
          style={{ backgroundColor: enabled ? '#5e6ad2' : '#3f3849' }}
          aria-pressed={enabled}
        >
          <motion.span
            animate={{ x: enabled ? 22 : 2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="inline-block h-5 w-5 rounded-full bg-white shadow-sm mt-1"
          />
        </button>
      </div>

      {/* Rate Input */}
      <div className="mb-6">
        <label
          htmlFor="rate-limit-input"
          className="block text-[14px] font-medium leading-[1.43] text-[#bdb8c0] mb-2"
          style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
        >
          Requests per minute
        </label>
        <div className="flex items-center gap-3">
          <input
            id="rate-limit-input"
            type="number"
            min={0}
            value={rate}
            onChange={handleRateChange}
            disabled={!enabled}
            className="w-full rounded-[6px] border border-[#23252a] bg-[#010102] px-3 py-2 text-[16px] font-medium leading-[1.5] text-white placeholder-[#3f3849] transition-colors duration-200 focus:border-[#5e6ad2] focus:outline-none focus:ring-1 focus:ring-[#5e6ad2] disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
          />
          <span
            className="text-[14px] leading-[1.43] text-[#3f3849] shrink-0"
            style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
          >
            req/min
          </span>
        </div>
        <p
          className="text-[12px] leading-[1.5] text-[#3f3849] mt-1.5"
          style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
        >
          Set to 0 to block all requests
        </p>
      </div>

      {/* Save Button */}
      <motion.button
        type="button"
        onClick={onSave}
        disabled={saving}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="inline-flex items-center justify-center gap-2 w-full rounded-[8px] px-4 py-3 text-[14px] font-bold leading-[1.14] tracking-[0.2px] text-white transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9dc1f5] disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
          backgroundColor: saving ? '#3f3849' : '#150f23',
          border: '1px solid #362d59',
        }}
      >
        {saving ? (
          <>
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Saving...
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            Save Configuration
          </>
        )}
      </motion.button>
    </motion.div>
  );
}
