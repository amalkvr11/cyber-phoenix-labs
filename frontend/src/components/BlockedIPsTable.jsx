import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, Globe, Clock, Ban } from "lucide-react";

const surfaceCard = "#0f1011";
const hairline = "#23252a";
const accent = "#5e6ad2";
const textPrimary = "#ffffff";
const textMuted = "#bdb8c0";
const textFaint = "#3f3849";
const onDarkMuted = "#bdb8c0";

export default function BlockedIPsTable({ blockedIps }) {
  const rows = blockedIps ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full"
      style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
    >
      <div
        className="rounded-[14px] border overflow-hidden"
        style={{
          backgroundColor: surfaceCard,
          borderColor: hairline,
          boxShadow: "0 2px 24px #000A, 0 0px 2px #5e6ad22f",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-5 border-b"
          style={{ borderColor: hairline }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center rounded-md"
              style={{ backgroundColor: "rgba(94,106,210,0.12)" }}
            >
              <ShieldAlert size={18} style={{ color: accent }} />
            </div>
            <div>
              <h3
                className="text-[20px] font-semibold leading-tight tracking-tight"
                style={{ color: textPrimary }}
              >
                Blocked IPs
              </h3>
              <p
                className="text-[13px] leading-snug mt-0.5"
                style={{ color: onDarkMuted }}
              >
                Active firewall blocks and recent bans
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-2 rounded-full px-3 py-1.5"
            style={{ backgroundColor: "rgba(94,106,210,0.12)" }}
          >
            <Ban size={14} style={{ color: accent }} />
            <span
              className="text-[12px] font-semibold"
              style={{ color: accent }}
            >
              {rows.length} blocked
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr
                className="border-b"
                style={{ borderColor: hairline, backgroundColor: "#0a0a0b" }}
              >
                <th
                  className="px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]"
                  style={{ color: textFaint }}
                >
                  IP Address
                </th>
                <th
                  className="px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]"
                  style={{ color: textFaint }}
                >
                  Reason
                </th>
                <th
                  className="px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]"
                  style={{ color: textFaint }}
                >
                  Timestamp
                </th>
                <th
                  className="px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-right"
                  style={{ color: textFaint }}
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {rows.length === 0 ? (
                  <motion.tr
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-[14px]"
                      style={{ color: textMuted }}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <Globe size={28} style={{ color: textFaint }} />
                        <span>No blocked IPs at the moment</span>
                      </div>
                    </td>
                  </motion.tr>
                ) : (
                  rows.map((row, idx) => (
                    <motion.tr
                      key={row?.id ?? row?.ip ?? `${row?.ip}-${idx}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{
                        duration: 0.3,
                        delay: idx * 0.04,
                        type: "spring",
                        stiffness: 300,
                      }}
                      className="border-b transition-colors duration-200 hover:bg-[#131316]"
                      style={{ borderColor: hairline }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="flex items-center justify-center rounded-md"
                            style={{
                              backgroundColor: "rgba(94,106,210,0.10)",
                            }}
                          >
                            <Globe
                              size={14}
                              style={{ color: accent }}
                            />
                          </div>
                          <span
                            className="text-[14px] font-medium tabular-nums"
                            style={{ color: textPrimary }}
                          >
                            {row?.ip ?? "—"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className="text-[14px]"
                          style={{ color: textMuted }}
                        >
                          {row?.reason ?? "—"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Clock
                            size={13}
                            style={{ color: textFaint }}
                          />
                          <span
                            className="text-[13px] tabular-nums"
                            style={{ color: textMuted }}
                          >
                            {row?.timestamp ?? "—"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide"
                          style={{
                            backgroundColor: "rgba(239,68,68,0.12)",
                            color: "#ef4444",
                          }}
                        >
                          <span
                            className="inline-block rounded-full"
                            style={{
                              width: 6,
                              height: 6,
                              backgroundColor: "#ef4444",
                            }}
                          />
                          Blocked
                        </span>
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {rows.length > 0 && (
          <div
            className="flex items-center justify-between px-6 py-3 border-t"
            style={{ borderColor: hairline }}
          >
            <span
              className="text-[12px]"
              style={{ color: textFaint }}
            >
              Showing {rows.length} entr{rows.length === 1 ? "y" : "ies"}
            </span>
            <span
              className="text-[12px]"
              style={{ color: textFaint }}
            >
              Updated just now
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
