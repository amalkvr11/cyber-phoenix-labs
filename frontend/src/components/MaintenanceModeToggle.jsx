import React from "react";
import { motion } from "framer-motion";

export default function MaintenanceModeToggle({ enabled, onToggle }) {
  const handleToggle = () => {
    if (typeof onToggle === "function") {
      onToggle(!enabled);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full"
    >
      <div
        className="flex items-center justify-between gap-4 rounded-[10px] border px-4 py-3"
        style={{
          backgroundColor: "#0f1011",
          borderColor: "#23252a",
        }}
      >
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-2 w-2 rounded-full"
            style={{
              backgroundColor: enabled ? "#c2ef4e" : "#3f3849",
              boxShadow: enabled ? "0 0 8px rgba(194,239,78,0.5)" : "none",
            }}
          />
          <span
            className="text-sm font-medium"
            style={{
              fontFamily: "Rubik, -apple-system, system-ui, sans-serif",
              color: enabled ? "#ffffff" : "#bdb8c0",
            }}
          >
            Maintenance Mode
          </span>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={!!enabled}
          onClick={handleToggle}
          className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-2"
          style={{
            backgroundColor: enabled ? "#5e6ad2" : "#3f3849",
            borderRadius: "9999px",
            outline: "none",
            focusVisibleRingColor: "#9dc1f5",
          }}
        >
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="inline-block h-5 w-5 rounded-full shadow"
            style={{
              backgroundColor: "#ffffff",
              transform: enabled ? "translateX(22px)" : "translateX(2px)",
              boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
            }}
          />
        </button>
      </div>
    </motion.div>
  );
}
