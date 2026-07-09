import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Camera,
  Shield,
  Activity,
  Settings,
  FileText,
  AlertTriangle,
  Lock,
  Users,
  BarChart3,
} from "lucide-react";

const iconMap = {
  overview: LayoutDashboard,
  dashboard: LayoutDashboard,
  camera: Camera,
  "live camera": Camera,
  status: Activity,
  "system status": Activity,
  security: Shield,
  settings: Settings,
  logs: FileText,
  alerts: AlertTriangle,
  users: Users,
  analytics: BarChart3,
  blocked: Lock,
  default: Activity,
};

function getIconForLabel(label) {
  const key = label?.toLowerCase?.() || "";
  return iconMap[key] || iconMap.default;
}

function SidebarNavigation({
  sections = [],
  currentSection,
  onSectionSelect,
  collapsed = false,
}) {
  const [expandedGroups, setExpandedGroups] = useState(() => {
    const init = {};
    (sections ?? []).forEach((s) => {
      if (s?.group) init[s.group] = true;
    });
    return init;
  });

  const toggleGroup = (group) => {
    setExpandedGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  const grouped = (sections ?? []).reduce((acc, section) => {
    const group = section?.group || "General";
    if (!acc[group]) acc[group] = [];
    acc[group].push(section);
    return acc;
  }, {});

  const groupOrder = Object.keys(grouped);

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="h-full flex flex-col"
      style={{
        width: collapsed ? 72 : 260,
        backgroundColor: "#0f1011",
        borderRight: "1px solid #23252a",
        fontFamily: "'Rubik', -apple-system, system-ui, sans-serif",
      }}
    >
      {/* Logo / Brand */}
      <div
        className="flex items-center gap-3 px-4"
        style={{
          height: 64,
          borderBottom: "1px solid #23252a",
        }}
      >
        <div
          className="flex items-center justify-center shrink-0"
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: "#5e6ad2",
          }}
        >
          <Shield size={18} color="#ffffff" strokeWidth={2.5} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="font-semibold text-sm whitespace-nowrap overflow-hidden"
              style={{ color: "#ffffff", letterSpacing: "-0.01em" }}
            >
              IDS Enterprise
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {groupOrder.map((group) => {
          const items = grouped[group] || [];
          const isExpanded = expandedGroups[group] !== false;

          return (
            <div key={group} className="mb-1">
              {/* Group header */}
              <button
                onClick={() => toggleGroup(group)}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md transition-colors duration-200"
                style={{
                  color: "#bdb8c0",
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "#ffffff")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "#bdb8c0")
                }
              >
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left">{group}</span>
                    <motion.span
                      animate={{ rotate: isExpanded ? 0 : -90 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown size={12} />
                    </motion.span>
                  </>
                )}
                {collapsed && (
                  <div className="mx-auto">
                    <div
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: "50%",
                        backgroundColor: "#5e6ad2",
                      }}
                    />
                  </div>
                )}
              </button>

              {/* Group items */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    {items.map((section) => {
                      const isActive = currentSection === section?.id;
                      const Icon = getIconForLabel(section?.label);

                      return (
                        <motion.button
                          key={section?.id || section?.label}
                          onClick={() => onSectionSelect?.(section?.id)}
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full flex items-center gap-3 rounded-lg transition-all duration-200"
                          style={{
                            padding: collapsed ? "10px" : "10px 12px",
                            marginBottom: 2,
                            backgroundColor: isActive
                              ? "rgba(94, 106, 210, 0.12)"
                              : "transparent",
                            color: isActive ? "#5e6ad2" : "#bdb8c0",
                            borderLeft: isActive
                              ? "2px solid #5e6ad2"
                              : "2px solid transparent",
                          }}
                          onMouseEnter={(e) => {
                            if (!isActive) {
                              e.currentTarget.style.backgroundColor =
                                "rgba(255,255,255,0.04)";
                              e.currentTarget.style.color = "#ffffff";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isActive) {
                              e.currentTarget.style.backgroundColor =
                                "transparent";
                              e.currentTarget.style.color = "#bdb8c0";
                            }
                          }}
                        >
                          <Icon
                            size={18}
                            strokeWidth={isActive ? 2.5 : 2}
                            className="shrink-0"
                          />
                          <AnimatePresence>
                            {!collapsed && (
                              <motion.span
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: "auto" }}
                                exit={{ opacity: 0, width: 0 }}
                                transition={{ duration: 0.15 }}
                                className="text-sm font-medium whitespace-nowrap overflow-hidden text-left"
                                style={{
                                  letterSpacing: "-0.01em",
                                }}
                              >
                                {section?.label}
                              </motion.span>
                            )}
                          </AnimatePresence>
                          {isActive && !collapsed && (
                            <motion.div
                              layoutId="sidebar-active-dot"
                              className="ml-auto shrink-0"
                              style={{
                                width: 6,
                                height: 6,
                                borderRadius: "50%",
                                backgroundColor: "#5e6ad2",
                              }}
                            />
                          )}
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* Bottom status */}
      <div
        className="px-3 py-3"
        style={{
          borderTop: "1px solid #23252a",
        }}
      >
        <div
          className="flex items-center gap-2 rounded-md px-2 py-2"
          style={{ backgroundColor: "rgba(94, 106, 210, 0.08)" }}
        >
          <div
            className="shrink-0"
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: "#c2ef4e",
              boxShadow: "0 0 6px rgba(194, 239, 78, 0.4)",
            }}
          />
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <span
                  className="text-xs font-medium"
                  style={{ color: "#bdb8c0" }}
                >
                  System Online
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}

export default SidebarNavigation;
