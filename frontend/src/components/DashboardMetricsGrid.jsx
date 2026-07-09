import React from "react";
import { motion } from "framer-motion";
import {
  Video,
  Users,
  ShieldAlert,
  Activity,
  Clock,
} from "lucide-react";

const iconMap = {
  cameras: Video,
  personnel: Users,
  intrusions: ShieldAlert,
  "motion alerts": Activity,
  uptime: Clock,
};

const labelMap = {
  cameras: "Active Cameras",
  personnel: "Personnel On Duty",
  intrusions: "Intrusions Today",
  "motion alerts": "Motion Alerts",
  uptime: "System Uptime",
};

const accentMap = {
  cameras: "#5e6ad2",
  personnel: "#6a5fc1",
  intrusions: "#fa7faa",
  "motion alerts": "#c2ef4e",
  uptime: "#5e6ad2",
};

function normalizeKey(raw) {
  if (!raw) return "";
  return String(raw).toLowerCase().trim();
}

export default function DashboardMetricsGrid({ metrics }) {
  const safeMetrics = metrics ?? {};
  const entries = Object.entries(safeMetrics);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
    >
      {entries.length === 0 && (
        <div className="col-span-full text-center text-sm text-[#bdb8c0] py-8">
          No metrics available
        </div>
      )}

      {entries.map(([key, value]) => {
        const nk = normalizeKey(key);
        const Icon = iconMap[nk] ?? Activity;
        const label = labelMap[nk] ?? key;
        const accent = accentMap[nk] ?? "#5e6ad2";
        const displayValue =
          value != null ? (typeof value === "number" ? value.toLocaleString() : String(value)) : "—";

        return (
          <motion.div
            key={key}
            variants={item}
            whileHover={{ y: -2, transition: { type: "spring", stiffness: 300 } }}
            className="relative rounded-[14px] border border-[#23252a] bg-[#0f1011] p-5"
            style={{ boxShadow: "0 2px 24px #000A, 0 0px 2px #5e6ad22f" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p
                  className="text-[14px] font-medium leading-[1.43] tracking-[0.2px] text-[#bdb8c0] mb-1"
                  style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                >
                  {label}
                </p>
                <p
                  className="text-[24px] font-semibold leading-[1.25] text-white truncate"
                  style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                >
                  {displayValue}
                </p>
              </div>
              <div
                className="shrink-0 flex items-center justify-center rounded-[10px] w-10 h-10"
                style={{ backgroundColor: `${accent}18` }}
              >
                <Icon size={20} color={accent} strokeWidth={2} />
              </div>
            </div>

            <div
              className="absolute bottom-0 left-0 right-0 h-[2px] rounded-b-[14px]"
              style={{
                background: `linear-gradient(90deg, ${accent}00, ${accent}, ${accent}00)`,
                opacity: 0.6,
              }}
            />
          </motion.div>
        );
      })}
    </motion.div>
  );
}
