import React, { useMemo } from "react";
import { motion } from "framer-motion";

/* ------------------------------------------------------------------ */
/*  Palette — pulled from the Sentry-inspired dark design spec         */
/* ------------------------------------------------------------------ */
const COLORS = {
  surface: "#0f1011",
  surfaceAlt: "#1f1633",
  border: "#23252a",
  text: "#ffffff",
  textMuted: "#bdb8c0",
  accent: "#5e6ad2",
  lime: "#c2ef4e",
  pink: "#fa7faa",
  violetMid: "#79628c",
  violetDeep: "#422082",
  inkDeep: "#1f1633",
};

const TYPE_COLORS = [
  COLORS.accent,
  COLORS.lime,
  COLORS.pink,
  COLORS.violetMid,
  COLORS.violetDeep,
  "#6a5fc1",
  "#9dc1f5",
  "#faad14",
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
function formatNumber(n) {
  if (n == null) return "0";
  return n.toLocaleString();
}

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */
export default function AttackBreakdownChart({ attackBreakdown }) {
  /* Null-safe data normalisation */
  const rows = useMemo(() => {
    if (!attackBreakdown) return [];
    if (Array.isArray(attackBreakdown)) return attackBreakdown;
    if (typeof attackBreakdown === "object") {
      return Object.entries(attackBreakdown).map(([type, count]) => ({
        type,
        count: Number(count) || 0,
      }));
    }
    return [];
  }, [attackBreakdown]);

  const total = useMemo(
    () => rows.reduce((sum, r) => sum + (r.count ?? 0), 0),
    [rows]
  );

  const maxCount = useMemo(
    () => (rows.length ? Math.max(...rows.map((r) => r.count ?? 0)) : 0),
    [rows]
  );

  /* Donut maths */
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  const segments = rows.map((row, i) => {
    const value = row.count ?? 0;
    const pct = total > 0 ? value / total : 0;
    const dash = pct * circumference;
    const offset = -accumulated;
    accumulated += dash;
    return {
      ...row,
      pct,
      dash,
      offset,
      color: TYPE_COLORS[i % TYPE_COLORS.length],
    };
  });

  const emptyState = rows.length === 0 || total === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="w-full rounded-[14px] border border-[#23252a] bg-[#0f1011] p-6"
      style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
    >
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h3
          className="text-lg font-semibold tracking-tight"
          style={{ color: COLORS.text }}
        >
          Attack Breakdown
        </h3>
        <span
          className="rounded-md px-2 py-0.5 text-xs font-semibold"
          style={{
            backgroundColor: COLORS.inkDeep,
            color: COLORS.textMuted,
          }}
        >
          {formatNumber(total)} incidents
        </span>
      </div>

      {emptyState ? (
        <div className="flex flex-col items-center justify-center py-10">
          <div
            className="mb-3 h-24 w-24 rounded-full border-4 border-dashed"
            style={{ borderColor: COLORS.border }}
          />
          <p className="text-sm" style={{ color: COLORS.textMuted }}>
            No incident data available
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-8 md:flex-row md:items-start">
          {/* Donut */}
          <div className="relative flex-shrink-0">
            <svg width="140" height="140" viewBox="0 0 140 140">
              {/* Background ring */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={COLORS.border}
                strokeWidth="10"
              />
              {/* Segments */}
              {segments.map((seg, i) => (
                <motion.circle
                  key={seg.type + i}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="10"
                  strokeDasharray={`${seg.dash} ${circumference - seg.dash}`}
                  strokeDashoffset={seg.offset}
                  strokeLinecap="round"
                  initial={{ strokeDasharray: `0 ${circumference}` }}
                  animate={{
                    strokeDasharray: `${seg.dash} ${circumference - seg.dash}`,
                  }}
                  transition={{ duration: 0.8, delay: i * 0.08, ease: "easeOut" }}
                  transform="rotate(-90 70 70)"
                />
              ))}
            </svg>

            {/* Centre label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span
                className="text-xl font-bold leading-none tracking-tight"
                style={{ color: COLORS.text }}
              >
                {formatNumber(total)}
              </span>
              <span
                className="mt-0.5 text-[10px] font-medium uppercase tracking-widest"
                style={{ color: COLORS.textMuted }}
              >
                Total
              </span>
            </div>
          </div>

          {/* Legend + bars */}
          <div className="flex w-full flex-col gap-4">
            {segments.map((seg, i) => {
              const barWidth =
                maxCount > 0 ? ((seg.count ?? 0) / maxCount) * 100 : 0;
              return (
                <motion.div
                  key={seg.type + i}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.3 + i * 0.06 }}
                  className="group"
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span
                        className="text-sm font-medium"
                        style={{ color: COLORS.text }}
                      >
                        {seg.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className="text-sm font-semibold tabular-nums"
                        style={{ color: COLORS.text }}
                      >
                        {formatNumber(seg.count)}
                      </span>
                      <span
                        className="w-10 text-right text-xs tabular-nums"
                        style={{ color: COLORS.textMuted }}
                      >
                        {Math.round(seg.pct * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Horizontal bar */}
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: COLORS.border }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: seg.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{
                        duration: 0.7,
                        delay: 0.4 + i * 0.06,
                        ease: "easeOut",
                      }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
