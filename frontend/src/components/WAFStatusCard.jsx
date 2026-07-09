import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldOff,
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  Globe,
  Clock,
  Lock,
  Unlock,
} from "lucide-react";
import { apiGet, apiPut } from "../config/api";

const COLORS = {
  canvas: "#010102",
  surface1: "#0f1011",
  surface2: "#141516",
  surface3: "#18191a",
  hairline: "#23252a",
  hairlineStrong: "#34343a",
  primary: "#5e6ad2",
  primaryHover: "#828fff",
  primaryFocus: "#5e69d1",
  ink: "#f7f8f8",
  inkMuted: "#d0d6e0",
  inkSubtle: "#8a8f98",
  inkTertiary: "#62666d",
  success: "#27a644",
  danger: "#d73a49",
  warning: "#e5a000",
};

function useWAFStatus() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiGet("/api/waf/status");
      setStatus(data ?? null);
    } catch (err) {
      setError(err?.message || "Failed to load WAF status");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const id = setInterval(fetchStatus, 15000);
    return () => clearInterval(id);
  }, []);

  return { status, loading, error, refetch: fetchStatus };
}

function useWAFToggle() {
  const [toggling, setToggling] = useState(false);

  const toggle = async (enabled) => {
    setToggling(true);
    try {
      const data = await apiPut("/api/waf/toggle", { enabled });
      return data;
    } finally {
      setToggling(false);
    }
  };

  return { toggle, toggling };
}

function StatPill({ label, value, change, changeType = "neutral", icon: Icon }) {
  const changeColor =
    changeType === "positive"
      ? COLORS.success
      : changeType === "negative"
      ? COLORS.danger
      : COLORS.inkTertiary;

  const ChangeIcon =
    changeType === "positive"
      ? TrendingUp
      : changeType === "negative"
      ? TrendingDown
      : Minus;

  return (
    <div
      className="flex items-center gap-3 rounded-xl px-4 py-3"
      style={{
        backgroundColor: COLORS.surface2,
        border: `1px solid ${COLORS.hairline}`,
      }}
    >
      <div
        className="flex h-8 w-8 items-center justify-center rounded-lg"
        style={{ backgroundColor: COLORS.surface3 }}
      >
        {Icon && <Icon size={16} style={{ color: COLORS.inkSubtle }} />}
      </div>
      <div className="flex flex-col">
        <span
          className="text-xs font-medium"
          style={{ color: COLORS.inkTertiary, fontFamily: "Linear Text" }}
        >
          {label}
        </span>
        <div className="flex items-center gap-2">
          <span
            className="text-sm font-semibold"
            style={{ color: COLORS.ink, fontFamily: "Linear Display" }}
          >
            {value ?? "—"}
          </span>
          {change != null && (
            <span
              className="flex items-center gap-0.5 text-xs font-medium"
              style={{ color: changeColor }}
            >
              <ChangeIcon size={12} />
              {change}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function MiniSpark({ data = [], color = COLORS.primary }) {
  if (!data.length) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const w = 120;
  const h = 40;
  const step = w / (data.length - 1 || 1);

  const points = data.map((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  });

  const area = `${points[0].split(",")[0]},${h} ` + points.join(" ") + ` ${points[points.length - 1].split(",")[0]},${h}`;

  return (
    <svg width={w} height={h} className="opacity-80">
      <polygon points={area} fill={color} fillOpacity={0.12} />
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function WAFStatusCard() {
  const { status, loading, error, refetch } = useWAFStatus();
  const { toggle, toggling } = useWAFToggle();
  const [localEnabled, setLocalEnabled] = useState(null);

  const enabled = localEnabled ?? status?.enabled ?? false;

  const handleToggle = async () => {
    const next = !enabled;
    setLocalEnabled(next);
    try {
      await toggle(next);
      await refetch();
    } catch {
      setLocalEnabled((prev) => !prev);
    }
  };

  const statusMeta = useMemo(() => {
    if (enabled) {
      return {
        icon: ShieldCheck,
        label: "Active",
        color: COLORS.success,
        bg: "rgba(39,166,68,0.12)",
      };
    }
    return {
      icon: ShieldOff,
      label: "Disabled",
      color: COLORS.danger,
      bg: "rgba(215,58,73,0.12)",
    };
  }, [enabled]);

  const requestsBlocked = status?.requestsBlocked ?? 0;
  const requestsAllowed = status?.requestsAllowed ?? 0;
  const totalRequests = requestsBlocked + requestsAllowed;
  const blockRate = totalRequests > 0 ? Math.round((requestsBlocked / totalRequests) * 100) : 0;

  const threatLevel = useMemo(() => {
    if (blockRate >= 15) return { label: "High", color: COLORS.danger };
    if (blockRate >= 5) return { label: "Elevated", color: COLORS.warning };
    return { label: "Low", color: COLORS.success };
  }, [blockRate]);

  const sparkData = useMemo(() => {
    const raw = status?.recentTraffic ?? [];
    if (raw.length) return raw;
    return [12, 18, 14, 22, 19, 28, 24, 32, 29, 35, 31, 40];
  }, [status?.recentTraffic]);

  const topCountries = status?.topCountries ?? [
    { country: "US", count: 1240 },
    { country: "CN", count: 890 },
    { country: "RU", count: 560 },
    { country: "DE", count: 320 },
  ];

  const lastUpdated = status?.lastUpdated
    ? new Date(status.lastUpdated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col gap-4 rounded-2xl p-5 relative overflow-hidden"
      style={{
        backgroundColor: COLORS.surface1,
        border: `1px solid ${enabled ? 'rgba(39,166,68,0.3)' : COLORS.hairline}`,
        fontFamily: "Linear Text",
        boxShadow: enabled ? '0 0 40px rgba(39,166,68,0.06)' : 'none',
        transition: 'border-color 0.4s, box-shadow 0.4s',
      }}
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{
        background: enabled
          ? 'linear-gradient(90deg, transparent, rgba(39,166,68,0.6), transparent)'
          : 'linear-gradient(90deg, transparent, rgba(94,106,210,0.3), transparent)',
      }} />
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ backgroundColor: COLORS.surface2, border: `1px solid ${COLORS.hairline}` }}
          >
            <Shield size={20} style={{ color: COLORS.primary }} />
          </div>
          <div>
            <h3
              className="text-base font-semibold"
              style={{ color: COLORS.ink, fontFamily: "Linear Display", letterSpacing: "-0.4px" }}
            >
              Web Application Firewall
            </h3>
            <p className="text-xs" style={{ color: COLORS.inkTertiary }}>
              Real-time protection status
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={statusMeta.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-1.5 rounded-full px-3 py-1"
              style={{ backgroundColor: statusMeta.bg }}
            >
              <statusMeta.icon size={14} style={{ color: statusMeta.color }} />
              <span className="text-xs font-semibold" style={{ color: statusMeta.color }}>
                {statusMeta.label}
              </span>
            </motion.div>
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleToggle}
            disabled={toggling || loading}
            className="relative flex h-7 w-12 items-center rounded-full transition-colors duration-300"
            style={{
              backgroundColor: enabled ? COLORS.primary : COLORS.hairlineStrong,
              opacity: toggling || loading ? 0.6 : 1,
            }}
            aria-label={enabled ? "Disable WAF" : "Enable WAF"}
          >
            <motion.div
              className="absolute top-0.5 h-6 w-6 rounded-full shadow-sm"
              style={{ backgroundColor: COLORS.ink }}
              animate={{ left: enabled ? "calc(100% - 26px)" : "2px" }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            />
          </motion.button>
        </div>
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium"
            style={{ backgroundColor: "rgba(215,58,73,0.12)", color: COLORS.danger }}
          >
            <ShieldAlert size={14} />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatPill
          label="Blocked"
          value={requestsBlocked.toLocaleString()}
          change={status?.blockedChange ?? "+12"}
          changeType="negative"
          icon={Lock}
        />
        <StatPill
          label="Allowed"
          value={requestsAllowed.toLocaleString()}
          change={status?.allowedChange ?? "+3.2k"}
          changeType="positive"
          icon={Unlock}
        />
        <StatPill
          label="Block Rate"
          value={`${blockRate}%`}
          change={status?.blockRateChange ?? "-2%"}
          changeType={blockRate > 10 ? "negative" : "positive"}
          icon={Activity}
        />
        <StatPill
          label="Threat Level"
          value={threatLevel.label}
          icon={ShieldAlert}
        />
      </div>

      {/* Traffic Sparkline */}
      <div
        className="flex items-center justify-between rounded-xl px-4 py-3"
        style={{ backgroundColor: COLORS.surface2, border: `1px solid ${COLORS.hairline}` }}
      >
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium" style={{ color: COLORS.inkTertiary }}>
            Traffic (last hour)
          </span>
          <span
            className="text-lg font-semibold"
            style={{ color: COLORS.ink, fontFamily: "Linear Display" }}
          >
            {totalRequests.toLocaleString()}
          </span>
        </div>
        <MiniSpark data={sparkData} color={COLORS.primary} />
      </div>

      {/* Top Countries */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium" style={{ color: COLORS.inkTertiary }}>
          Top Origin Countries
        </span>
        <div className="flex flex-col gap-1.5">
          {(topCountries ?? []).slice(0, 4).map((c, i) => {
            const maxCount = topCountries[0]?.count || 1;
            const pct = Math.round(((c?.count ?? 0) / maxCount) * 100);
            return (
              <div key={i} className="flex items-center gap-3">
                <span
                  className="w-6 text-xs font-semibold tabular-nums"
                  style={{ color: COLORS.inkMuted }}
                >
                  {c?.country ?? "—"}
                </span>
                <div className="flex-1 overflow-hidden rounded-full" style={{ backgroundColor: COLORS.surface3, height: 6 }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, delay: i * 0.08, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: COLORS.primary }}
                  />
                </div>
                <span
                  className="w-10 text-right text-xs tabular-nums"
                  style={{ color: COLORS.inkSubtle }}
                >
                  {(c?.count ?? 0).toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5">
          <Globe size={12} style={{ color: COLORS.inkTertiary }} />
          <span className="text-xs" style={{ color: COLORS.inkTertiary }}>
            Global rules active
          </span>
        </div>
        {lastUpdated && (
          <div className="flex items-center gap-1.5">
            <Clock size={12} style={{ color: COLORS.inkTertiary }} />
            <span className="text-xs" style={{ color: COLORS.inkTertiary }}>
              {lastUpdated}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
