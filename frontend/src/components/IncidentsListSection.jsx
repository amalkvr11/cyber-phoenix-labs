import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Filter,
  ChevronDown,
  X,
  Activity,
  Search,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types / helpers                                                   */
/* ------------------------------------------------------------------ */

const STATUS_META = {
  critical: {
    label: "Critical",
    icon: ShieldAlert,
    dot: "#ef4444",
    bg: "rgba(239,68,68,0.12)",
    text: "#fca5a5",
  },
  high: {
    label: "High",
    icon: AlertTriangle,
    dot: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    text: "#fcd34d",
  },
  medium: {
    label: "Medium",
    icon: Activity,
    dot: "#5e6ad2",
    bg: "rgba(94,106,210,0.12)",
    text: "#a5b4fc",
  },
  low: {
    label: "Low",
    icon: ShieldCheck,
    dot: "#27a644",
    bg: "rgba(39,166,68,0.12)",
    text: "#86efac",
  },
};

function timeAgo(iso) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

function classNames(...c) {
  return c.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ */
/*  Demo data (mirrors a real IDS backend shape)                      */
/* ------------------------------------------------------------------ */

const DEMO_INCIDENTS = [
  {
    id: "INC-2024-0892",
    title: "SQL Injection Attempt on /api/v1/users",
    status: "critical",
    source: "WAF",
    ip: "185.220.101.44",
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
    description:
      "Multiple UNION-based SQL injection payloads detected in query parameters. Request blocked and IP auto-blacklisted.",
    affected: ["api-gateway", "user-service"],
    mitigated: true,
  },
  {
    id: "INC-2024-0891",
    title: "Brute-force Login Surge Detected",
    status: "high",
    source: "Auth Monitor",
    ip: "192.168.47.12",
    timestamp: new Date(Date.now() - 18 * 60000).toISOString(),
    description:
      ">120 failed login attempts in 60s from single source. Rate-limit triggered; account temporarily locked.",
    affected: ["auth-service"],
    mitigated: true,
  },
  {
    id: "INC-2024-0890",
    title: "Unusual Outbound Data Transfer",
    status: "high",
    source: "DLP",
    ip: "10.0.4.22",
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    description:
      "Anomalous 4.2 GB egress to unknown endpoint detected by data-loss-prevention heuristics.",
    affected: ["file-store", "network-egress"],
    mitigated: false,
  },
  {
    id: "INC-2024-0889",
    title: "XSS Payload in Contact Form",
    status: "medium",
    source: "WAF",
    ip: "203.0.113.77",
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    description:
      "Reflected XSS script tag blocked before reaching application server. No customer data exposed.",
    affected: ["marketing-site"],
    mitigated: true,
  },
  {
    id: "INC-2024-0888",
    title: "TLS Certificate Expiry Warning",
    status: "low",
    source: "Infra Scanner",
    ip: "—",
    timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
    description:
      "Edge certificate expires in 14 days. Auto-renewal scheduled.",
    affected: ["cdn-edge"],
    mitigated: true,
  },
  {
    id: "INC-2024-0887",
    title: "Port Scan Detected from External Range",
    status: "medium",
    source: "IDS Sensor",
    ip: "91.207.175.0/24",
    timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
    description:
      "Reconnaissance sweep on ports 22, 443, 8080 observed. No successful handshakes.",
    affected: ["firewall", "bastion"],
    mitigated: true,
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export default function IncidentsListSection() {
  const [incidents] = useState(DEMO_INCIDENTS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  /* counts */
  const counts = useMemo(() => {
    const c = { all: incidents.length };
    incidents.forEach((i) => {
      c[i.status] = (c[i.status] || 0) + 1;
    });
    return c;
  }, [incidents]);

  /* filtered */
  const filtered = useMemo(() => {
    let list = [...incidents];
    if (statusFilter !== "all") {
      list = list.filter((i) => i.status === statusFilter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.id.toLowerCase().includes(q) ||
          i.source.toLowerCase().includes(q) ||
          i.ip.toLowerCase().includes(q)
      );
    }
    return list;
  }, [incidents, statusFilter, query]);

  /* auto-expand first critical on mount */
  useEffect(() => {
    const firstCritical = incidents.find((i) => i.status === "critical");
    if (firstCritical) setExpandedId(firstCritical.id);
  }, [incidents]);

  const toggleExpand = (id) =>
    setExpandedId((prev) => (prev === id ? null : id));

  return (
    <section
      className="w-full"
      style={{ fontFamily: "'Linear Text', Inter, Helvetica, Arial, sans-serif" }}
    >
      {/* Header row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2
            className="text-[22px] font-medium tracking-[-0.4px] leading-[1.25]"
            style={{ fontFamily: "'Linear Display', Inter, Helvetica, Arial, sans-serif", color: "#f7f8f8" }}
          >
            Incidents
          </h2>
          <p className="text-[14px] leading-[1.5] mt-1" style={{ color: "#8a8f98" }}>
            Real-time security threats and response status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "#62666d" }}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search incidents…"
              className="pl-9 pr-3 py-[8px] text-[14px] rounded-md border outline-none transition-colors w-56"
              style={{
                background: "#0f1011",
                borderColor: "#23252a",
                color: "#f7f8f8",
                fontFamily: "'Linear Text', Inter, Helvetica, Arial, sans-serif",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#5e6ad2")}
              onBlur={(e) => (e.target.style.borderColor = "#23252a")}
            />
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="flex items-center gap-2 px-3 py-[8px] rounded-md text-[14px] font-medium transition-colors"
            style={{
              background: showFilters ? "#18191a" : "#0f1011",
              border: "1px solid #23252a",
              color: "#f7f8f8",
            }}
          >
            <Filter size={14} />
            <span>Filter</span>
            <ChevronDown
              size={14}
              className={classNames("transition-transform", showFilters && "rotate-180")}
            />
          </button>
        </div>
      </div>

      {/* Filter chips */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-5"
          >
            <div className="flex flex-wrap gap-2">
              {[
                { key: "all", label: `All ${counts.all ?? 0}` },
                { key: "critical", label: `Critical ${counts.critical ?? 0}` },
                { key: "high", label: `High ${counts.high ?? 0}` },
                { key: "medium", label: `Medium ${counts.medium ?? 0}` },
                { key: "low", label: `Low ${counts.low ?? 0}` },
              ].map((chip) => {
                const active = statusFilter === chip.key;
                return (
                  <button
                    key={chip.key}
                    onClick={() => setStatusFilter(chip.key)}
                    className="px-3 py-[6px] rounded-full text-[13px] font-medium transition-all"
                    style={{
                      background: active ? "#5e6ad2" : "#0f1011",
                      color: active ? "#ffffff" : "#8a8f98",
                      border: active ? "1px solid #5e6ad2" : "1px solid #23252a",
                    }}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Incident list */}
      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((inc, idx) => {
            const meta = STATUS_META[inc.status] || STATUS_META.low;
            const Icon = meta.icon;
            const isOpen = expandedId === inc.id;

            return (
              <motion.article
                key={inc.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                onClick={() => toggleExpand(inc.id)}
                className="cursor-pointer rounded-xl border transition-all"
                style={{
                  background: isOpen ? "#141516" : "#0f1011",
                  borderColor: isOpen ? `${meta.dot}55` : "#23252a",
                  boxShadow: isOpen ? `0 0 24px ${meta.dot}12` : 'none',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = `${meta.dot}44`;
                }}
                onMouseLeave={(e) => {
                  if (!isOpen) e.currentTarget.style.borderColor = "#23252a";
                }}
              >
                {/* Row summary */}
                <div className="flex items-center gap-4 px-5 py-4">
                  {/* Status icon */}
                  <div
                    className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: meta.bg }}
                  >
                    <Icon size={18} style={{ color: meta.dot }} />
                  </div>

                  {/* Title + meta */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="text-[14px] font-medium truncate"
                        style={{ color: "#f7f8f8" }}
                      >
                        {inc.title}
                      </span>
                      <span
                        className="hidden sm:inline-block px-2 py-[2px] rounded-full text-[11px] font-medium"
                        style={{ background: meta.bg, color: meta.text }}
                      >
                        {meta.label}
                      </span>
                      {inc.mitigated && (
                        <span
                          className="hidden sm:inline-block px-2 py-[2px] rounded-full text-[11px] font-medium"
                          style={{
                            background: "rgba(39,166,68,0.12)",
                            color: "#86efac",
                          }}
                        >
                          Mitigated
                        </span>
                      )}
                    </div>
                    <div
                      className="flex items-center gap-3 mt-1 text-[12px]"
                      style={{ color: "#62666d" }}
                    >
                      <span className="font-mono">{inc.id}</span>
                      <span>·</span>
                      <span>{inc.source}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        {timeAgo(inc.timestamp)}
                      </span>
                    </div>
                  </div>

                  {/* IP pill */}
                  <div
                    className="hidden md:flex items-center gap-2 px-3 py-[6px] rounded-md text-[12px] font-mono"
                    style={{ background: "#18191a", color: "#8a8f98", border: "1px solid #23252a" }}
                  >
                    {inc.ip}
                  </div>

                  {/* Expand chevron */}
                  <ChevronDown
                    size={16}
                    className={classNames(
                      "shrink-0 transition-transform duration-200",
                      isOpen && "rotate-180"
                    )}
                    style={{ color: "#62666d" }}
                  />
                </div>

                {/* Expanded detail */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div
                        className="px-5 pb-5 pt-1 border-t"
                        style={{ borderColor: "#23252a" }}
                      >
                        <p
                          className="text-[14px] leading-[1.6] max-w-3xl"
                          style={{ color: "#d0d6e0" }}
                        >
                          {inc.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mt-4">
                          <span
                            className="text-[12px] font-medium uppercase tracking-[0.08em]"
                            style={{ color: "#62666d" }}
                          >
                            Affected
                          </span>
                          {(inc.affected ?? []).map((svc) => (
                            <span
                              key={svc}
                              className="px-2 py-[3px] rounded-md text-[12px] font-medium"
                              style={{
                                background: "#18191a",
                                color: "#8a8f98",
                                border: "1px solid #23252a",
                              }}
                            >
                              {svc}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-3 mt-4">
                          <button
                            className="px-4 py-[8px] rounded-md text-[14px] font-medium transition-colors"
                            style={{
                              background: "#5e6ad2",
                              color: "#ffffff",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              // future: link to incident detail page
                            }}
                          >
                            View Details
                          </button>
                          <button
                            className="px-4 py-[8px] rounded-md text-[14px] font-medium transition-colors"
                            style={{
                              background: "#0f1011",
                              color: "#f7f8f8",
                              border: "1px solid #23252a",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.borderColor = "#34343a")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.borderColor = "#23252a")
                            }
                            onClick={(e) => e.stopPropagation()}
                          >
                            Acknowledge
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </AnimatePresence>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 rounded-xl border"
            style={{ background: "#0f1011", borderColor: "#23252a" }}
          >
            <X size={28} style={{ color: "#62666d" }} />
            <p className="mt-3 text-[14px]" style={{ color: "#8a8f98" }}>
              No incidents match your filters.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
