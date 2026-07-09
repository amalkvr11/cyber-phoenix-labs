import React from "react";
import { motion } from "framer-motion";
import { Activity, ShieldAlert } from "lucide-react";

export default function MotionDetectionToggle({ enabled, onToggle, disabled }) {
  const handleClick = () => {
    if (!disabled && onToggle) {
      onToggle(!enabled);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative w-full rounded-[14px] border border-[#23252a] bg-[#0f1011] p-6"
      style={{
        boxShadow: "0 2px 24px #000A, 0 0px 2px #5e6ad22f",
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-[10px]"
            style={{
              backgroundColor: enabled ? "#5e6ad2" : "#23252a",
              transition: "background-color 0.3s ease",
            }}
          >
            {enabled ? (
              <Activity className="h-5 w-5 text-white" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-[#bdb8c0]" />
            )}
          </div>
          <div className="flex flex-col">
            <span
              className="text-[16px] font-semibold leading-[1.25] tracking-[0] text-white"
              style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
            >
              Motion Detection
            </span>
            <span
              className="text-[14px] font-normal leading-[1.43] tracking-[0] text-[#bdb8c0]"
              style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
            >
              {enabled ? "System actively monitoring for motion" : "Monitoring paused — no alerts will fire"}
            </span>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={!!enabled}
          disabled={!!disabled}
          onClick={handleClick}
          className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-300 focus:outline-none"
          style={{
            backgroundColor: enabled ? "#5e6ad2" : "#23252a",
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.6 : 1,
          }}
        >
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="inline-block h-5 w-5 rounded-full bg-white shadow"
            style={{
              translateX: enabled ? 22 : 2,
            }}
          />
        </button>
      </div>

      {enabled && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-4 overflow-hidden"
        >
          <div className="flex items-center gap-2 rounded-[6px] border border-[#23252a] bg-[#150f23] px-3 py-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c2ef4e] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#c2ef4e]" />
            </span>
            <span
              className="text-[12px] font-semibold uppercase tracking-[0.25px] text-[#c2ef4e]"
              style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
            >
              Live
            </span>
            <span
              className="text-[12px] font-normal tracking-[0] text-[#bdb8c0]"
              style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
            >
              Motion alerts are armed and streaming to the dashboard.
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
