import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ShieldAlert, CheckCircle2, Circle, Play } from "lucide-react";

const stepStatusIcon = (status) => {
  if (status === "completed")
    return <CheckCircle2 className="w-4 h-4 text-[#c2ef4e] shrink-0" />;
  if (status === "in-progress")
    return <Play className="w-4 h-4 text-[#fa7faa] shrink-0" />;
  return <Circle className="w-4 h-4 text-[#3f3849] shrink-0" />;
};

const stepStatusBadge = (status) => {
  const map = {
    completed: {
      bg: "rgba(194,239,78,0.12)",
      color: "#c2ef4e",
      label: "Completed",
    },
    "in-progress": {
      bg: "rgba(250,127,170,0.12)",
      color: "#fa7faa",
      label: "In Progress",
    },
    pending: {
      bg: "rgba(63,56,73,0.35)",
      color: "#bdb8c0",
      label: "Pending",
    },
  };
  const s = map[status] || map.pending;
  return (
    <span
      className="inline-block text-[10px] font-semibold uppercase tracking-[0.25px] px-2 py-0.5 rounded-[4px]"
      style={{ background: s.bg, color: s.color }}
    >
      {s.label}
    </span>
  );
};

export default function IncidentResponsePlaybooks({ playbooks }) {
  const [openIndex, setOpenIndex] = useState(0);

  const items = playbooks ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-9 h-9 rounded-[10px] bg-[rgba(106,95,193,0.15)] border border-[#362d59]">
          <ShieldAlert className="w-4.5 h-4.5 text-[#6a5fc1]" />
        </div>
        <div>
          <h3
            className="text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-white"
            style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
          >
            Incident Response Playbooks
          </h3>
          <p
            className="text-[14px] leading-[1.43] text-[#bdb8c0] mt-0.5"
            style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
          >
            Step-by-step protocols for security incidents
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {items.map((pb, idx) => {
          const isOpen = openIndex === idx;
          const completedCount = (pb.steps ?? []).filter(
            (s) => s?.status === "completed"
          ).length;
          const totalSteps = (pb.steps ?? []).length;
          const progress = totalSteps > 0 ? completedCount / totalSteps : 0;

          return (
            <motion.div
              key={pb?.id ?? idx}
              layout
              className="rounded-[14px] border border-[#23252a] bg-[#0f1011] overflow-hidden"
              style={{ boxShadow: "0 2px 24px #000A, 0 0px 2px #5e6ad22f" }}
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex items-center justify-center w-8 h-8 rounded-[8px] shrink-0 text-[13px] font-bold"
                    style={{
                      background: "rgba(106,95,193,0.15)",
                      color: "#6a5fc1",
                      fontFamily: "Rubik, -apple-system, system-ui, sans-serif",
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div
                      className="text-[15px] font-medium leading-[1.4] text-white truncate"
                      style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                    >
                      {pb?.title ?? "Untitled Playbook"}
                    </div>
                    <div
                      className="text-[12px] leading-[1.5] text-[#bdb8c0] mt-0.5"
                      style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                    >
                      {pb?.description ?? ""}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:flex flex-col items-end gap-1">
                    <span
                      className="text-[11px] font-medium text-[#bdb8c0]"
                      style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                    >
                      {completedCount}/{totalSteps} steps
                    </span>
                    <div className="w-20 h-1.5 rounded-full bg-[#1f1633] overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: "#6a5fc1" }}
                        initial={{ width: 0 }}
                        animate={{ width: `${progress * 100}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-4 h-4 text-[#bdb8c0]" />
                  </motion.div>
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pt-1">
                      <div className="flex flex-col gap-0">
                        {(pb?.steps ?? []).map((step, sIdx) => (
                          <motion.div
                            key={step?.id ?? sIdx}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.25,
                              delay: sIdx * 0.05,
                            }}
                            className="flex items-start gap-3 py-3 border-b border-[#23252a] last:border-b-0"
                          >
                            <div className="mt-0.5">
                              {stepStatusIcon(step?.status)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className="text-[14px] font-medium leading-[1.43] text-white"
                                  style={{
                                    fontFamily:
                                      "Rubik, -apple-system, system-ui, sans-serif",
                                  }}
                                >
                                  {step?.title ?? "Untitled Step"}
                                </span>
                                {stepStatusBadge(step?.status)}
                              </div>
                              {step?.description && (
                                <p
                                  className="text-[13px] leading-[1.5] text-[#bdb8c0] mt-1"
                                  style={{
                                    fontFamily:
                                      "Rubik, -apple-system, system-ui, sans-serif",
                                  }}
                                >
                                  {step.description}
                                </p>
                              )}
                              {step?.command && (
                                <div className="mt-2 rounded-[6px] bg-[#150f23] border border-[#362d59] px-3 py-2">
                                  <code
                                    className="text-[12px] leading-[1.5] text-[#c2ef4e] font-mono"
                                    style={{
                                      fontFamily:
                                        "Monaco, Menlo, Ubuntu Mono, monospace",
                                    }}
                                  >
                                    {step.command}
                                  </code>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {totalSteps === 0 && (
                        <div
                          className="text-[13px] text-[#bdb8c0] py-4"
                          style={{
                            fontFamily:
                              "Rubik, -apple-system, system-ui, sans-serif",
                          }}
                        >
                          No steps defined for this playbook.
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {items.length === 0 && (
        <div className="rounded-[14px] border border-[#23252a] bg-[#0f1011] px-5 py-10 text-center">
          <ShieldAlert className="w-8 h-8 text-[#3f3849] mx-auto mb-3" />
          <p
            className="text-[14px] text-[#bdb8c0]"
            style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
          >
            No incident response playbooks available.
          </p>
        </div>
      )}
    </motion.div>
  );
}
