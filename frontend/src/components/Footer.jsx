import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function Footer() {
  const year = new Date().getFullYear();

  const footerLinks = [
    { label: "Dashboard", route: "#dashboard" },
    { label: "Security", route: "#security" },
    { label: "System", route: "#system" },
  ];

  return (
    <motion.footer
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="w-full border-t"
      style={{
        backgroundColor: "#010102",
        borderColor: "#23252a",
        fontFamily: "'Linear Text', 'Inter', -apple-system, system-ui, sans-serif",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center">
        {/* Brand */}
        <div className="flex flex-col gap-1">
          <span
            className="text-sm font-semibold tracking-tight"
            style={{
              fontFamily: "'Linear Display', 'Inter', -apple-system, system-ui, sans-serif",
              color: "#f7f8f8",
            }}
          >
            IDS Enterprise Security Dashboard
          </span>
          <span
            className="text-xs"
            style={{ color: "#62666d" }}
          >
            Enterprise-grade security monitoring
          </span>
        </div>

        {/* Links */}
        <nav className="flex flex-wrap items-center gap-6">
          {footerLinks.map((link) => (
            <Link
              key={link.label}
              to={link.route}
              className="text-sm transition-colors duration-200 hover:text-white"
              style={{ color: "#8a8f98" }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Copyright */}
        <span
          className="text-xs"
          style={{ color: "#62666d" }}
        >
          &copy; {year} IDS Enterprise Security Dashboard
        </span>
      </div>
    </motion.footer>
  );
}
