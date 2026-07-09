import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import DashboardMetricsCard from "../components/DashboardMetricsCard";
import CameraFeedSection from "../components/CameraFeedSection";
import SystemControlsPanel from "../components/SystemControlsPanel";
import WAFStatusCard from "../components/WAFStatusCard";
import AuditTrailSection from "../components/AuditTrailSection";
import IncidentsListSection from "../components/IncidentsListSection";
import Footer from "../components/Footer";
import AuthModal from "../components/AuthModal";
import { apiGet, apiPost } from "../config/api";

const canvas = "#010102";
const surface1 = "#0f1011";
const hairline = "#23252a";
const ink = "#f7f8f8";
const inkMuted = "#d0d6e0";
const inkSubtle = "#8a8f98";
const primary = "#5e6ad2";
const primaryHover = "#828fff";

const GridBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#23252a" strokeWidth="0.5" />
        </pattern>
        <radialGradient id="fade" cx="50%" cy="0%" r="70%">
          <stop offset="0%" stopColor="#010102" stopOpacity="0" />
          <stop offset="100%" stopColor="#010102" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
      <rect width="100%" height="100%" fill="url(#fade)" />
    </svg>
    {/* Glow orb */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(94,106,210,0.18) 0%, transparent 70%)",
        filter: "blur(40px)" }} />
  </div>
);

function useAuth() {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);

  const login = (data) => {
    if (data?.token) localStorage.setItem("token", data.token);
    if (data?.user) localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data?.token || null);
    setUser(data?.user || null);
  };

  const logout = async () => {
    try {
      await apiPost("/api/logout", {});
    } catch {
      // ignore
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return { user, token, login, logout };
}

export default function Home() {
  const { user, token, login, logout } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [security, setSecurity] = useState(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [loadingSecurity, setLoadingSecurity] = useState(true);

  useEffect(() => {
    if (!token) {
      setShowAuth(true);
    }
  }, [token]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingMetrics(true);
        const data = await apiGet("/api/dashboard/overview");
        if (mounted) setMetrics(data);
      } catch {
        // ignore
      } finally {
        if (mounted) setLoadingMetrics(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingSecurity(true);
        const data = await apiGet("/api/security/summary");
        if (mounted) setSecurity(data);
      } catch {
        // ignore
      } finally {
        if (mounted) setLoadingSecurity(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleAuthSuccess = (data) => {
    login(data);
    setShowAuth(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: canvas, color: ink }}
    >
      <Header onLogout={logout} user={user} />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 min-w-0">
          {/* Hero */}
          <section className="relative overflow-hidden">
            <GridBackground />
            <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-32">
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 mb-6"
                style={{ backgroundColor: "rgba(94,106,210,0.12)", border: "1px solid rgba(94,106,210,0.3)" }}
              >
                <span className="inline-block rounded-full" style={{ width: 6, height: 6, backgroundColor: "#27a644" }} />
                <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: primary }}>Enterprise Security Platform</span>
              </motion.div>

              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-10">
                <div className="max-w-2xl">
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="font-semibold tracking-tight"
                    style={{
                      fontFamily: "'Linear Display', -apple-system, system-ui, sans-serif",
                      fontSize: "clamp(2.8rem, 5.5vw, 4.5rem)",
                      lineHeight: 1.06,
                      letterSpacing: "-0.04em",
                      color: ink,
                    }}
                  >
                    IDS Enterprise{" "}
                    <span style={{
                      background: "linear-gradient(135deg, #5e6ad2 0%, #828fff 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}>Security</span>{" "}Dashboard
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
                    className="mt-5 text-lg leading-relaxed"
                    style={{
                      fontFamily: "'Linear Text', -apple-system, system-ui, sans-serif",
                      color: inkMuted,
                      maxWidth: 540,
                    }}
                  >
                    Real-time intrusion detection, camera monitoring, and system controls in one unified command center.
                  </motion.p>

                  {/* Feature pills */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.15 }}
                    className="mt-5 flex flex-wrap gap-2"
                  >
                    {["WAF Protection", "Face MFA", "SIEM Monitoring", "Live Camera Feed"].map((f) => (
                      <span key={f} className="text-xs font-medium rounded-full px-3 py-1"
                        style={{ backgroundColor: "rgba(255,255,255,0.05)", color: inkSubtle, border: "1px solid #23252a" }}>
                        {f}
                      </span>
                    ))}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: 0.22 }}
                    className="mt-8 flex items-center gap-3"
                  >
                    <motion.button
                      whileHover={{ scale: 1.03, boxShadow: "0 0 24px rgba(94,106,210,0.45)" }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setShowAuth(true)}
                      className="inline-flex items-center rounded-lg px-6 py-3 text-sm font-semibold transition-all"
                      style={{
                        fontFamily: "'Linear Text', -apple-system, system-ui, sans-serif",
                        background: "linear-gradient(135deg, #5e6ad2 0%, #7b89f5 100%)",
                        color: "#ffffff",
                        boxShadow: "0 0 16px rgba(94,106,210,0.3)",
                      }}
                    >
                      Access Dashboard
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        const el = document.getElementById("dashboard");
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className="inline-flex items-center rounded-lg px-6 py-3 text-sm font-semibold transition-all"
                      style={{
                        fontFamily: "'Linear Text', -apple-system, system-ui, sans-serif",
                        backgroundColor: "rgba(255,255,255,0.05)",
                        color: inkMuted,
                        border: `1px solid ${hairline}`,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.09)";
                        e.currentTarget.style.borderColor = primary;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)";
                        e.currentTarget.style.borderColor = hairline;
                      }}
                    >
                      View Live Feed
                    </motion.button>
                  </motion.div>
                </div>

                {/* Live stat tiles */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.28 }}
                  className="flex flex-col gap-3 w-full md:w-auto md:min-w-[260px]"
                >
                  {[
                    { label: "System Status", value: loadingMetrics ? "—" : metrics?.system_status || "Operational", dot: "#27a644" },
                    { label: "Uptime", value: loadingMetrics ? "—" : metrics?.uptime || "99.99%", dot: "#5e6ad2" },
                    { label: "Threats Blocked", value: loadingMetrics ? "—" : metrics?.threats_blocked || "0", dot: "#e5a000" },
                  ].map((tile) => (
                    <div key={tile.label} className="rounded-xl p-4"
                      style={{ backgroundColor: surface1, border: `1px solid ${hairline}` }}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="inline-block rounded-full" style={{ width: 7, height: 7, backgroundColor: tile.dot }} />
                        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: inkSubtle }}>{tile.label}</span>
                      </div>
                      <div className="text-2xl font-semibold tracking-tight"
                        style={{ fontFamily: "'Linear Display', -apple-system, system-ui, sans-serif", color: ink }}>
                        {tile.value}
                      </div>
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </section>

          {/* Dashboard content */}
          <div className="max-w-7xl mx-auto px-6 pb-16">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* Left column */}
              <div className="flex flex-col gap-6">
                <motion.div
                  variants={itemVariants}
                  id="dashboard"
                  className="rounded-xl p-6"
                  style={{ backgroundColor: surface1, border: `1px solid ${hairline}` }}
                >
                  <DashboardMetricsCard metrics={metrics} loading={loadingMetrics} />
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="rounded-xl p-6"
                  style={{ backgroundColor: surface1, border: `1px solid ${hairline}` }}
                >
                  <CameraFeedSection />
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  id="system"
                  className="rounded-xl p-6"
                  style={{ backgroundColor: surface1, border: `1px solid ${hairline}` }}
                >
                  <SystemControlsPanel />
                </motion.div>
              </div>

              {/* Right column */}
              <div className="flex flex-col gap-6">
                <motion.div
                  variants={itemVariants}
                  id="security"
                  className="rounded-xl p-6"
                  style={{ backgroundColor: surface1, border: `1px solid ${hairline}` }}
                >
                  <WAFStatusCard data={security} loading={loadingSecurity} />
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="rounded-xl p-6"
                  style={{ backgroundColor: surface1, border: `1px solid ${hairline}` }}
                >
                  <AuditTrailSection data={security?.audit_trail || []} loading={loadingSecurity} />
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="rounded-xl p-6"
                  style={{ backgroundColor: surface1, border: `1px solid ${hairline}` }}
                >
                  <IncidentsListSection data={security?.incidents || []} loading={loadingSecurity} />
                </motion.div>
              </div>
            </motion.div>
          </div>

          <Footer />
        </main>
      </div>

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}
