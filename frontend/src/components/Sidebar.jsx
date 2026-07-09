import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Shield,
  Settings,
  ChevronLeft,
  ChevronRight,
  Activity,
  Camera,
  FileText,
  AlertTriangle,
  Lock,
} from 'lucide-react';

const sections = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '#dashboard',
  },
  {
    id: 'security',
    label: 'Security',
    icon: Shield,
    href: '#security',
  },
  {
    id: 'system',
    label: 'System',
    icon: Settings,
    href: '#system',
  },
];

const subItems = [
  { id: 'metrics', label: 'Metrics', icon: Activity, parent: 'dashboard' },
  { id: 'camera', label: 'Camera Feed', icon: Camera, parent: 'dashboard' },
  { id: 'waf', label: 'WAF Status', icon: Lock, parent: 'security' },
  { id: 'audit', label: 'Audit Trail', icon: FileText, parent: 'security' },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle, parent: 'security' },
  { id: 'controls', label: 'Controls', icon: Settings, parent: 'system' },
];

const canvas = '#010102';
const surface1 = '#0f1011';
const surface2 = '#141516';
const hairline = '#23252a';
const primary = '#5e6ad2';
const ink = '#f7f8f8';
const inkMuted = '#d0d6e0';
const inkSubtle = '#8a8f98';
const inkTertiary = '#62666d';

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedSection, setExpandedSection] = useState('dashboard');
  const location = useLocation();

  const toggleSection = (id) => {
    setExpandedSection((prev) => (prev === id ? null : id));
  };

  const isActive = (href) => {
    if (href.startsWith('#')) {
      return location.hash === href;
    }
    return location.pathname === href;
  };

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col h-screen sticky top-0 select-none"
      style={{
        width: collapsed ? 64 : 240,
        backgroundColor: canvas,
        borderRight: `1px solid rgba(94,106,210,0.15)`,
        fontFamily: 'Linear Text, Inter, Helvetica, Arial, sans-serif',
        boxShadow: '1px 0 0 rgba(94,106,210,0.06)',
      }}
    >
      {/* Collapse toggle */}
      <div className="flex items-center justify-end px-3 py-3">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center justify-center rounded-md transition-colors duration-200"
          style={{
            width: 28,
            height: 28,
            color: inkSubtle,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = ink)}
          onMouseLeave={(e) => (e.currentTarget.style.color = inkSubtle)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Brand mark */}
      <div className="px-3 pb-4">
        <div
          className="flex items-center gap-2 rounded-lg"
          style={{
            padding: collapsed ? '8px 0' : '8px 10px',
            justifyContent: collapsed ? 'center' : 'flex-start',
          }}
        >
          <div
            className="flex items-center justify-center rounded-md shrink-0"
            style={{
              width: 28,
              height: 28,
              backgroundColor: primary,
            }}
          >
            <Shield size={16} color="#ffffff" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="whitespace-nowrap overflow-hidden"
                style={{
                  fontFamily: 'Linear Display, Inter, Helvetica, Arial, sans-serif',
                  fontSize: 14,
                  fontWeight: 600,
                  color: ink,
                  letterSpacing: '-0.02em',
                }}
              >
                IDS Security
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {sections.map((section) => {
          const Icon = section.icon;
          const active = isActive(section.href);
          const open = expandedSection === section.id;
          const children = subItems.filter((s) => s.parent === section.id);

          return (
            <div key={section.id}>
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (collapsed) {
                    setCollapsed(false);
                    setExpandedSection(section.id);
                  } else {
                    toggleSection(section.id);
                  }
                }}
                className="w-full flex items-center gap-2 rounded-md transition-colors duration-200"
                style={{
                  padding: collapsed ? '8px 0' : '8px 10px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  backgroundColor: active ? surface2 : 'transparent',
                  color: active ? ink : inkMuted,
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.backgroundColor = surface1;
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <Icon size={18} className="shrink-0" />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.18 }}
                      className="whitespace-nowrap overflow-hidden text-left"
                      style={{
                        fontSize: 13,
                        fontWeight: 500,
                        letterSpacing: '0.01em',
                      }}
                    >
                      {section.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Sub-items */}
              <AnimatePresence>
                {!collapsed && open && children.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="mt-1 ml-5 space-y-0.5" style={{ borderLeft: `1px solid ${hairline}` }}>
                      {children.map((child) => {
                        const ChildIcon = child.icon;
                        const childActive = location.hash === `#${child.id}`;
                        return (
                          <Link
                            key={child.id}
                            to={`#${child.id}`}
                            className="flex items-center gap-2 rounded-md transition-colors duration-200"
                            style={{
                              padding: '6px 10px 6px 12px',
                              color: childActive ? ink : inkSubtle,
                              backgroundColor: childActive ? surface2 : 'transparent',
                              fontSize: 12,
                              fontWeight: 500,
                              letterSpacing: '0.01em',
                            }}
                            onMouseEnter={(e) => {
                              if (!childActive) e.currentTarget.style.color = inkMuted;
                            }}
                            onMouseLeave={(e) => {
                              if (!childActive) e.currentTarget.style.color = inkSubtle;
                            }}
                          >
                            <ChildIcon size={14} className="shrink-0" />
                            <span className="whitespace-nowrap">{child.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* Bottom status */}
      <div className="px-3 py-3" style={{ borderTop: `1px solid ${hairline}` }}>
        <div
          className="flex items-center gap-2 rounded-md"
          style={{
            padding: collapsed ? '6px 0' : '6px 10px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            backgroundColor: surface1,
          }}
        >
          <span
            className="inline-block rounded-full shrink-0"
            style={{
              width: 8,
              height: 8,
              backgroundColor: '#27a644',
            }}
          />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.18 }}
                className="whitespace-nowrap overflow-hidden"
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: inkMuted,
                  letterSpacing: '0.01em',
                }}
              >
                System Online
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}
