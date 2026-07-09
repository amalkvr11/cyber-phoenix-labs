import React, { useState } from "react";
import { motion } from "framer-motion";
import { Shield, ShieldCheck, ShieldAlert, Power, Lock, Unlock, RefreshCw, Activity } from "lucide-react";

const controls = [
  {
    id: "ids",
    label: "IDS Engine",
    description: "Intrusion Detection System",
    iconOn: ShieldCheck,
    iconOff: ShieldAlert,
    defaultOn: true,
  },
  {
    id: "firewall",
    label: "Firewall",
    description: "Network traffic filtering",
    iconOn: ShieldCheck,
    iconOff: ShieldAlert,
    defaultOn: true,
  },
  {
    id: "mfa",
    label: "Face MFA",
    description: "Multi-factor authentication",
    iconOn: Lock,
    iconOff: Unlock,
    defaultOn: true,
  },
  {
    id: "scan",
    label: "Auto Scan",
    description: "Continuous vulnerability scan",
    iconOn: Activity,
    iconOff: Activity,
    defaultOn: false,
  },
];

function ToggleSwitch({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={[
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5e6ad2]",
        checked ? "bg-[#5e6ad2]" : "bg-[#23252a]",
        disabled ? "opacity-50 cursor-not-allowed" : "",
      ].join(" ")}
    >
      <span
        className={[
          "inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300",
          checked ? "translate-x-6" : "translate-x-1",
        ].join(" ")}
      />
    </button>
  );
}

export default function SystemControlsPanel() {
  const [states, setStates] = useState(() =>
    controls.reduce((acc, c) => {
      acc[c.id] = c.defaultOn;
      return acc;
    }, {})
  );
  const [restarting, setRestarting] = useState(false);
  const [lastAction, setLastAction] = useState(null);

  const toggle = (id) => {
    setStates((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      const ctrl = controls.find((c) => c.id === id);
      setLastAction(`${ctrl?.label} turned ${next[id] ? "ON" : "OFF"}`);
      return next;
    });
  };

  const allOn = controls.every((c) => states[c.id]);
  const allOff = controls.every((c) => !states[c.id]);

  const setAll = (value) => {
    setStates((prev) => {
      const next = {};
      controls.forEach((c) => (next[c.id] = value));
      setLastAction(`All systems ${value ? "ENABLED" : "DISABLED"}`);
      return next;
    });
  };

  const handleRestart = () => {
    setRestarting(true);
    setLastAction("System restart initiated…");
    setTimeout(() => {
      setRestarting(false);
      setLastAction("System restart completed");
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-2xl border bg-[#0f1011] p-6 relative overflow-hidden"
      style={{ borderColor: 'rgba(94,106,210,0.2)', boxShadow: '0 0 0 1px rgba(94,106,210,0.06)' }}
      style={{ fontFamily: "'Linear Text', Inter, Helvetica, Arial, sans-serif" }}
    >
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3
            className="text-[22px] font-medium tracking-[-0.4px] text-[#f7f8f8]"
            style={{ fontFamily: "'Linear Display', Inter, Helvetica, Arial, sans-serif" }}
          >
            System Controls
          </h3>
          <p className="mt-1 text-sm leading-[1.5] text-[#8a8f98]">
            Toggle core security services
          </p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setAll(true)}
            disabled={allOn}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#141516] px-3 py-1.5 text-sm font-medium text-[#f7f8f8] transition-colors hover:bg-[#18191a] disabled:opacity-40"
          >
            <Power className="h-3.5 w-3.5" />
            Enable all
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setAll(false)}
            disabled={allOff}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#141516] px-3 py-1.5 text-sm font-medium text-[#f7f8f8] transition-colors hover:bg-[#18191a] disabled:opacity-40"
          >
            <Power className="h-3.5 w-3.5" />
            Disable all
          </motion.button>
        </div>
      </div>

      <div className="space-y-3">
        {controls.map((c, i) => {
          const on = !!states[c.id];
          const Icon = on ? c.iconOn : c.iconOff;
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              className="flex items-center justify-between rounded-xl border border-[#23252a] bg-[#141516] px-4 py-3 transition-colors hover:border-[#34343a]"
            >
              <div className="flex items-center gap-3">
                <div
                  className={[
                    "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                    on ? "bg-[#5e6ad2]/15 text-[#5e6ad2]" : "bg-[#18191a] text-[#62666d]",
                  ].join(" ")}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-[#f7f8f8]">{c.label}</div>
                  <div className="text-xs text-[#8a8f98]">{c.description}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={[
                    "text-xs font-medium",
                    on ? "text-[#27a644]" : "text-[#8a8f98]",
                  ].join(" ")}
                >
                  {on ? "Active" : "Inactive"}
                </span>
                <ToggleSwitch checked={on} onChange={() => toggle(c.id)} />
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#23252a] pt-4">
        <div className="flex items-center gap-2">
          {lastAction ? (
            <span className="text-xs text-[#8a8f98]">{lastAction}</span>
          ) : (
            <span className="text-xs text-[#62666d]">No recent actions</span>
          )}
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleRestart}
          disabled={restarting}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#5e6ad2] px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#828fff] disabled:opacity-60"
        >
          <RefreshCw className={["h-3.5 w-3.5", restarting ? "animate-spin" : ""].join(" ")} />
          {restarting ? "Restarting…" : "Restart services"}
        </motion.button>
      </div>
    </motion.div>
  );
}
