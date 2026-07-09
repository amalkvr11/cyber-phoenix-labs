import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Link, LogOut, Menu, ShieldCheck, User, X } from "lucide-react";

const displayFont = "'Linear Display', -apple-system, system-ui, sans-serif";
const bodyFont = "'Linear Text', -apple-system, system-ui, sans-serif";

const navLinks = [
  { label: "Dashboard", route: "#dashboard" },
  { label: "Security", route: "#security" },
  { label: "System", route: "#system" },
];

function scrollToHash(hash) {
  if (!hash || !hash.startsWith("#")) return;
  const id = hash.slice(1);
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export default function Header({ onLogout, user }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isHome = location.pathname === "/";

  const handleNavClick = (route) => {
    setMobileOpen(false);
    if (route.startsWith("#")) {
      if (isHome) {
        scrollToHash(route);
      } else {
        window.location.href = "/" + route;
      }
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-50"
      style={{
        backgroundColor: "rgba(10, 10, 12, 0.9)",
        backdropFilter: "blur(24px) saturate(160%)",
        WebkitBackdropFilter: "blur(24px) saturate(160%)",
        borderBottom: "1px solid rgba(94,106,210,0.15)",
        boxShadow: "0 1px 0 rgba(94,106,210,0.08), 0 4px 24px rgba(0,0,0,0.3)",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 select-none"
          onClick={() => setMobileOpen(false)}
        >
          <motion.div
            whileHover={{ rotate: [0, -6, 6, 0] }}
            transition={{ duration: 0.5 }}
            className="flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ backgroundColor: "#5e6ad2" }}
          >
            <ShieldCheck className="h-5 w-5 text-white" />
          </motion.div>
          <span
            className="text-lg font-bold tracking-tight text-white"
            style={{ fontFamily: displayFont }}
          >
            IDS Enterprise Security Dashboard
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active = isHome && location.hash === link.route;
            return (
              <button
                key={link.route}
                onClick={() => handleNavClick(link.route)}
                className="relative rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200"
                style={{
                  fontFamily: bodyFont,
                  color: active ? "#ffffff" : "#bdb8c0",
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.color = "#bdb8c0";
                }}
              >
                {link.label}
                {active && (
                  <motion.div
                    layoutId="header-nav-underline"
                    className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                    style={{ backgroundColor: "#5e6ad2" }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right side: user + logout */}
        <div className="hidden items-center gap-3 md:flex">
          {user && (
            <div
              className="flex items-center gap-2 rounded-full px-3 py-1.5"
              style={{
                backgroundColor: "rgba(94, 106, 210, 0.12)",
                border: "1px solid rgba(94, 106, 210, 0.25)",
              }}
            >
              <User className="h-4 w-4" style={{ color: "#9aa3f2" }} />
              <span
                className="text-sm font-medium"
                style={{ fontFamily: bodyFont, color: "#e8e6ec" }}
              >
                {user?.name || user?.email || "User"}
              </span>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200"
            style={{
              fontFamily: bodyFont,
              backgroundColor: "rgba(255,255,255,0.06)",
              color: "#e8e6ec",
              border: "1px solid #23252a",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.10)";
              e.currentTarget.style.borderColor = "#5e6ad2";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.06)";
              e.currentTarget.style.borderColor = "#23252a";
            }}
          >
            <LogOut className="h-4 w-4" />
            Log out
          </motion.button>
        </div>

        {/* Mobile hamburger */}
        <button
          className="inline-flex items-center justify-center rounded-lg p-2 md:hidden"
          style={{ color: "#e8e6ec" }}
          onClick={() => setMobileOpen((s) => !s)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden md:hidden"
            style={{
              borderTop: "1px solid #23252a",
              backgroundColor: "rgba(15, 16, 17, 0.95)",
              backdropFilter: "blur(20px) saturate(140%)",
              WebkitBackdropFilter: "blur(20px) saturate(140%)",
            }}
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {navLinks.map((link) => {
                const active = isHome && location.hash === link.route;
                return (
                  <button
                    key={link.route}
                    onClick={() => handleNavClick(link.route)}
                    className="flex items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors"
                    style={{
                      fontFamily: bodyFont,
                      color: active ? "#ffffff" : "#bdb8c0",
                      backgroundColor: active
                        ? "rgba(94, 106, 210, 0.12)"
                        : "transparent",
                    }}
                  >
                    {link.label}
                  </button>
                );
              })}

              <div className="my-2 h-px" style={{ backgroundColor: "#23252a" }} />

              {user && (
                <div
                  className="flex items-center gap-2 rounded-lg px-3 py-2"
                  style={{ color: "#e8e6ec" }}
                >
                  <User className="h-4 w-4" style={{ color: "#9aa3f2" }} />
                  <span className="text-sm font-medium" style={{ fontFamily: bodyFont }}>
                    {user?.name || user?.email || "User"}
                  </span>
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setMobileOpen(false);
                  onLogout?.();
                }}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold"
                style={{
                  fontFamily: bodyFont,
                  color: "#e8e6ec",
                  backgroundColor: "rgba(255,255,255,0.06)",
                  border: "1px solid #23252a",
                }}
              >
                <LogOut className="h-4 w-4" />
                Log out
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
