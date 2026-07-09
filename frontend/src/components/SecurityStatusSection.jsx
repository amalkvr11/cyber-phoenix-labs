import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Shield, ShieldAlert, ShieldCheck, ShieldX, Activity, Globe, Lock } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  SecurityStatusSection                                               */
/*  Displays the current WAF (Web Application Firewall) state.          */
/*  Props: wafStatus — { enabled: boolean, mode?: string,             */
/*                       threatsBlocked?: number,                       */
/*                       lastUpdated?: string, rules?: number }         */
/* ------------------------------------------------------------------ */

const surfaceCard = "#0f1011";
const inkDeep = "#1f1633";
const accentViolet = "#6a5fc1";
const accentLime = "#c2ef4e";
const accentPink = "#fa7faa";
const onDarkMuted = "#bdb8c0";
const onDarkFaint = "#3f3849";
const hairline = "#23252a";
const onPrimary = "#ffffff";

const fontDisplay = "'Rubik', -apple-system, system-ui, sans-serif";
const fontBody = "'Rubik', -apple-system, system-ui, sans-serif";

function formatNumber(n) {
  if (n == null) return "—";
  return n.toLocaleString();
}

function timeAgo(iso) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function SecurityStatusSection({ wafStatus }) {
  const status = wafStatus ?? {};
  const enabled = !!status.enabled;
  const mode = status.mode ?? "monitoring";
  const threatsBlocked = status.threatsBlocked ?? 0;
  const lastUpdated = status.lastUpdated ?? null;
  const rules = status.rules ?? 0;

  const meta = useMemo(() => {
    if (enabled && mode === "active") {
      return {
        icon: ShieldCheck,
        label: "WAF Active",
        sub: "Blocking threats in real-time",
        tone: accentLime,
        glow: "0 0 24px rgba(194,239,78,0.18)",
      };
    }
    if (enabled && mode === "monitoring") {
      return {
        icon: ShieldAlert,
        label: "WAF Monitoring",
        sub: "Logging only — no blocking",
        tone: "#f5c542",
        glow: "0 0 24px rgba(245,197,66,0.18)",
      };
    }
    if (!enabled) {
      return {
        icon: ShieldX,
        label: "WAF Disabled",
        sub: "Firewall is offline",
        tone: accentPink,
        glow: "0 0 24px rgba(250,127,170,0.18)",
      };
    }
    return {
      icon: Shield,
      label: "WAF Unknown",
      sub: "Status unavailable",
      tone: onDarkMuted,
      glow: "none",
    };
  }, [enabled, mode]);

  const Icon = meta.icon;

  const statItems = [
    {
      icon: Lock,
      value: formatNumber(threatsBlocked),
      label: "Threats Blocked",
    },
    {
      icon: Globe,
      value: formatNumber(rules),
      label: "Active Rules",
    },
    {
      icon: Activity,
      value: timeAgo(lastUpdated),
      label: "Last Updated",
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="w-full"
      style={{ fontFamily: fontBody }}
    >
      <div
        className="rounded-[14px] border p-6 md:p-8"
        style={{
          backgroundColor: surfaceCard,
          borderColor: hairline,
          boxShadow: "0 2px 24px #000A, 0 0px 2px #5e6ad22f",
        }}
      >
        {/* Header row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.06, rotate: 2 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="flex items-center justify-center rounded-[10px] w-11 h-11"
              style={{ backgroundColor: inkDeep }}
            >
              <Icon size={22} color={meta.tone} />
            </motion.div>
            <div>
              <h2
                className="text-[20px] font-semibold leading-tight tracking-tight"
                style={{ fontFamily: fontDisplay, color: onPrimary }}
              >
                {meta.label}
              </h2>
              <p className="text-sm mt-0.5" style={{ color: onDarkMuted }}>
                {meta.sub}
              </p>
            </div>
          </div>

          {/* Mode pill */}
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide"
              style={{
                backgroundColor: enabled ? `${meta.tone}18` : `${accentPink}18`,
                color: enabled ? meta.tone : accentPink,
                border: `1px solid ${enabled ? `${meta.tone}28` : `${accentPink}28`}`,
              }}
            >
              <span
                className="inline-block rounded-full"
                style={{
                  width: 6,
                  height: 6,
                  backgroundColor: enabled ? meta.tone : accentPink,
                  boxShadow: enabled ? `0 0 6px ${meta.tone}` : `0 0 6px ${accentPink}`,
                }}
              />
              {enabled ? mode : "offline"}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px w-full mb-6" style={{ backgroundColor: hairline }} />

        {/* Stats grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {statItems.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.08, duration: 0.35 }}
              whileHover={{ y: -2, boxShadow: meta.glow }}
              className="rounded-[10px] border p-4 flex items-center gap-3"
              style={{
                backgroundColor: inkDeep,
                borderColor: hairline,
              }}
            >
              <div
                className="flex items-center justify-center rounded-lg w-9 h-9 shrink-0"
                style={{ backgroundColor: `${accentViolet}18` }}
              >
                <item.icon size={18} color={accentViolet} />
              </div>
              <div className="min-w-0">
                <div
                  className="text-lg font-semibold leading-tight truncate"
                  style={{ fontFamily: fontDisplay, color: onPrimary }}
                >
                  {item.value}
                </div>
                <div
                  className="text-xs mt-0.5 truncate"
                  style={{ color: onDarkMuted }}
                >
                  {item.label}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Footer hint */}
        <div className="mt-5 flex items-center gap-2">
          <div
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: enabled ? meta.tone : accentPink,
              boxShadow: enabled ? `0 0 8px ${meta.tone}` : `0 0 8px ${accentPink}`,
            }}
          />
          <span className="text-xs" style={{ color: onDarkFaint }}>
            {enabled
              ? "WAF is operational and protecting endpoints."
              : "WAF is currently disabled — endpoints are unprotected."}
          </span>
        </div>
      </div>
    </motion.section>
  );
}
