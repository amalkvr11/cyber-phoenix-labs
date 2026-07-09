import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  User,
  Settings,
  Lock,
  Unlock,
  Activity,
  ChevronDown,
  Search,
  Filter,
} from "lucide-react";
import { apiGet } from "../config/api";

const statusMeta = {
  success: {
    icon: ShieldCheck,
    color: "#27a644",
    bg: "rgba(39,166,68,0.12)",
    label: "Success",
  },
  warning: {
    icon: ShieldAlert,
    color: "#e8b923",
    bg: "rgba(232,185,35,0.12)",
    label: "Warning",
  },
  failure: {
    icon: ShieldX,
    color: "#ef4444",
    bg: "rgba(239,68,68,0.12)",
    label: "Failure",
  },
};

const eventIconMap = {
  login: User,
  logout: Unlock,
  password_change: Lock,
  mfa_enabled: ShieldCheck,
  mfa_disabled: ShieldX,
  role_change: Settings,
  policy_update: ShieldCheck,
  system_config: Settings,
  camera_access: Activity,
  waf_toggle: ShieldCheck,
  intrusion_detected: ShieldAlert,
  blocked_ip: ShieldX,
};

function formatTimeAgo(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.max(0, Math.floor((now - d) / 1000));
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export default function AuditTrailSection() {
  const [rawItems, setRawItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [visibleCount, setVisibleCount] = useState(10);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const data = await apiGet("/api/audit-trail");
        if (!cancelled) {
          setRawItems(Array.isArray(data) ? data : data?.items ?? []);
        }
      } catch (e) {
        if (!cancelled) setError(e?.message || "Failed to load audit trail");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  const items = useMemo(() => {
    let list = [...(rawItems ?? [])];
    if (statusFilter !== "all") {
      list = list.filter((it) => (it?.status ?? "success") === statusFilter);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((it) => {
        const hay = [
          it?.event_type,
          it?.user,
          it?.ip,
          it?.details,
          it?.resource,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }
    return list.sort(
      (a, b) => new Date(b?.timestamp ?? 0) - new Date(a?.timestamp ?? 0)
    );
  }, [rawItems, statusFilter, query]);

  const visibleItems = items.slice(0, visibleCount);
  const canLoadMore = visibleItems.length < items.length;

  const statusCounts = useMemo(() => {
    const counts = { success: 0, warning: 0, failure: 0 };
    (rawItems ?? []).forEach((it) => {
      const s = it?.status ?? "success";
      if (counts[s] != null) counts[s]++;
    });
    return counts;
  }, [rawItems]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full"
      style={{ fontFamily: "'Linear Text', Inter, Helvetica, Arial, sans-serif" }}
    >
      <div
        className="rounded-xl border overflow-hidden"
        style={{
          backgroundColor: "#0f1011",
          borderColor: "rgba(94,106,210,0.2)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3), 0 0 0 1px rgba(94,106,210,0.06)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: "#23252a" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center rounded-md"
              style={{
                width: 32,
                height: 32,
                backgroundColor: "rgba(94,106,210,0.12)",
              }}
            >
              <Activity size={16} color="#5e6ad2" />
            </div>
            <div>
              <h3
                className="text-base font-semibold"
                style={{
                  fontFamily: "'Linear Display', Inter, Helvetica, Arial, sans-serif",
                  color: "#f7f8f8",
                  letterSpacing: "-0.4px",
                }}
              >
                Audit Trail
              </h3>
              <p className="text-xs" style={{ color: "#8a8f98" }}>
                System activity history for security compliance
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            {["all", "success", "warning", "failure"].map((s) => (
              <button
                key={s}
                onClick={() => {
                  setStatusFilter(s);
                  setVisibleCount(10);
                }}
                className="text-xs font-medium rounded-full px-3 py-1 transition-colors"
                style={{
                  backgroundColor:
                    statusFilter === s ? "#23252a" : "transparent",
                  color: statusFilter === s ? "#f7f8f8" : "#62666d",
                  border: "1px solid",
                  borderColor: statusFilter === s ? "#34343a" : "transparent",
                }}
              >
                {s === "all"
                  ? "All"
                  : `${s.charAt(0).toUpperCase() + s.slice(1)} ${
                      s !== "all" ? `(${statusCounts[s] ?? 0})` : ""
                    }`}
              </button>
            ))}
          </div>
        </div>

        {/* Toolbar */}
        <div
          className="flex items-center gap-3 px-5 py-3 border-b"
          style={{ borderColor: "#23252a" }}
        >
          <div
            className="flex items-center gap-2 rounded-md px-3 py-2 flex-1"
            style={{ backgroundColor: "#141516", border: "1px solid #23252a" }}
          >
            <Search size={14} color="#62666d" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(10);
              }}
              placeholder="Search events, users, IPs…"
              className="bg-transparent text-sm outline-none w-full placeholder:text-[#62666d]"
              style={{ color: "#f7f8f8" }}
            />
          </div>
          <div className="sm:hidden">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setVisibleCount(10);
              }}
              className="text-xs rounded-md px-2 py-2 outline-none"
              style={{
                backgroundColor: "#141516",
                color: "#f7f8f8",
                border: "1px solid #23252a",
              }}
            >
              <option value="all">All</option>
              <option value="success">Success</option>
              <option value="warning">Warning</option>
              <option value="failure">Failure</option>
            </select>
          </div>
        </div>

        {/* Rows */}
        <div className="divide-y" style={{ borderColor: "#23252a" }}>
          {loading && (
            <div className="px-5 py-8 text-center text-sm" style={{ color: "#8a8f98" }}>
              Loading audit trail…
            </div>
          )}

          {!loading && error && (
            <div className="px-5 py-8 text-center text-sm" style={{ color: "#ef4444" }}>
              {error}
            </div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="px-5 py-8 text-center text-sm" style={{ color: "#8a8f98" }}>
              No audit events found.
            </div>
          )}

          <AnimatePresence>
            {!loading &&
              !error &&
              visibleItems.map((it, idx) => {
                const id = it?.id ?? `${idx}`;
                const status = it?.status ?? "success";
                const meta = statusMeta[status] ?? statusMeta.success;
                const StatusIcon = meta.icon;
                const EventIcon = eventIconMap[it?.event_type] ?? Activity;
                const isOpen = expandedId === id;

                return (
                  <motion.div
                    key={id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.3) }}
                    className="group"
                  >
                    <button
                      onClick={() => setExpandedId((prev) => (prev === id ? null : id))}
                      className="w-full text-left"
                    >
                      <div className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-[#141516]">
                        <div
                          className="flex items-center justify-center rounded-md shrink-0"
                          style={{
                            width: 28,
                            height: 28,
                            backgroundColor: meta.bg,
                          }}
                        >
                          <StatusIcon size={14} color={meta.color} />
                        </div>

                        <div className="flex items-center gap-2 min-w-0">
                          <EventIcon size={14} color="#8a8f98" />
                          <span
                            className="text-sm font-medium truncate"
                            style={{ color: "#f7f8f8" }}
                          >
                            {it?.event_type
                              ? it.event_type
                                  .replace(/_/g, " ")
                                  .replace(/\b\w/g, (c) => c.toUpperCase())
                              : "Event"}
                          </span>
                        </div>

                        <div
                          className="hidden md:block text-xs truncate flex-1"
                          style={{ color: "#8a8f98" }}
                        >
                          {it?.user ? `by ${it.user}` : ""}
                          {it?.resource ? ` • ${it.resource}` : ""}
                        </div>

                        <div className="flex items-center gap-3 ml-auto shrink-0">
                          <span
                            className="hidden sm:inline-block text-xs rounded-full px-2 py-0.5"
                            style={{
                              backgroundColor: meta.bg,
                              color: meta.color,
                            }}
                          >
                            {meta.label}
                          </span>
                          <span className="text-xs" style={{ color: "#62666d" }}>
                            {formatTimeAgo(it?.timestamp)}
                          </span>
                          <motion.div
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronDown size={14} color="#62666d" />
                          </motion.div>
                        </div>
                      </div>
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div
                            className="px-5 pb-4 pt-1 grid gap-2 text-xs"
                            style={{ color: "#8a8f98" }}
                          >
                            <div className="flex flex-wrap gap-x-4 gap-y-1">
                              <span>
                                <span style={{ color: "#62666d" }}>Timestamp:</span>{" "}
                                {formatDate(it?.timestamp)}
                              </span>
                              {it?.ip && (
                                <span>
                                  <span style={{ color: "#62666d" }}>IP:</span> {it.ip}
                                </span>
                              )}
                              {it?.user && (
                                <span>
                                  <span style={{ color: "#62666d" }}>User:</span> {it.user}
                                </span>
                              )}
                              {it?.resource && (
                                <span>
                                  <span style={{ color: "#62666d" }}>Resource:</span>{" "}
                                  {it.resource}
                                </span>
                              )}
                            </div>
                            {it?.details && (
                              <div
                                className="rounded-md p-3 mt-1"
                                style={{
                                  backgroundColor: "#141516",
                                  border: "1px solid #23252a",
                                  color: "#d0d6e0",
                                }}
                              >
                                {typeof it.details === "string"
                                  ? it.details
                                  : JSON.stringify(it.details, null, 2)}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
          </AnimatePresence>
        </div>

        {/* Footer */}
        {canLoadMore && (
          <div
            className="flex items-center justify-between px-5 py-3 border-t"
            style={{ borderColor: "#23252a" }}
          >
            <span className="text-xs" style={{ color: "#62666d" }}>
              Showing {visibleItems.length} of {items.length}
            </span>
            <button
              onClick={() => setVisibleCount((c) => c + 10)}
              className="text-xs font-medium rounded-md px-3 py-1.5 transition-colors"
              style={{
                backgroundColor: "#141516",
                color: "#d0d6e0",
                border: "1px solid #23252a",
              }}
            >
              Load more
            </button>
          </div>
        )}
      </div>
    </motion.section>
  );
}
