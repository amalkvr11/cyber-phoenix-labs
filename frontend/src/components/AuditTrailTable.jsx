import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ChevronDown, ChevronUp, Shield, ShieldAlert, ShieldCheck, User, Eye, Lock, Unlock, AlertTriangle, Activity, RefreshCw } from 'lucide-react';

const ACTION_ICONS = {
  login: User,
  logout: User,
  view: Eye,
  block: ShieldAlert,
  unblock: ShieldCheck,
  enable: Lock,
  disable: Unlock,
  alert: AlertTriangle,
  default: Activity,
};

const ACTION_COLORS = {
  login: '#c2ef4e',
  logout: '#bdb8c0',
  view: '#9dc1f5',
  block: '#fa7faa',
  unblock: '#c2ef4e',
  enable: '#c2ef4e',
  disable: '#fa7faa',
  alert: '#fa7faa',
  default: '#bdb8c0',
};

function formatTimestamp(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  if (isNaN(d.getTime())) return String(ts);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function getActionIcon(action) {
  const key = (action ?? '').toString().toLowerCase();
  return ACTION_ICONS[key] || ACTION_ICONS.default;
}

function getActionColor(action) {
  const key = (action ?? '').toString().toLowerCase();
  return ACTION_COLORS[key] || ACTION_COLORS.default;
}

export default function AuditTrailTable({ auditTrail, currentUser }) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('timestamp');
  const [sortDir, setSortDir] = useState('desc');
  const [filterAction, setFilterAction] = useState('All');

  const rows = useMemo(() => (auditTrail ?? []), [auditTrail]);

  const actions = useMemo(() => {
    const set = new Set(['All']);
    rows.forEach((r) => {
      const a = (r?.action ?? 'default').toString();
      if (a) set.add(a.charAt(0).toUpperCase() + a.slice(1).toLowerCase());
    });
    return Array.from(set);
  }, [rows]);

  const filtered = useMemo(() => {
    let data = rows.slice();
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter((r) =>
        (r?.action ?? '').toString().toLowerCase().includes(q) ||
        (r?.user ?? '').toString().toLowerCase().includes(q) ||
        (r?.ip ?? '').toString().toLowerCase().includes(q) ||
        (r?.details ?? '').toString().toLowerCase().includes(q)
      );
    }
    if (filterAction !== 'All') {
      data = data.filter((r) =>
        (r?.action ?? '').toString().toLowerCase() === filterAction.toLowerCase()
      );
    }
    data.sort((a, b) => {
      const aVal = (a?.[sortKey] ?? '');
      const bVal = (b?.[sortKey] ?? '');
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      if (aStr < bStr) return sortDir === 'asc' ? -1 : 1;
      if (aStr > bStr) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [rows, search, filterAction, sortKey, sortDir]);

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  const SortIcon = sortDir === 'asc' ? ChevronUp : ChevronDown;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="w-full rounded-[14px] border border-[#23252a] bg-[#0f1011] shadow-[0_2px_24px_#000A,0_0px_2px_#5e6ad22f]"
      style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
    >
      {/* Header */}
      <div className="flex flex-col gap-4 px-6 pt-6 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#1f1633]">
            <Shield className="h-5 w-5 text-[#5e6ad2]" />
          </div>
          <div>
            <h3
              className="text-[20px] font-semibold leading-[1.25] tracking-[-0.01em] text-white"
              style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
            >
              Audit Trail
            </h3>
            <p className="mt-0.5 text-[14px] leading-[1.43] text-[#bdb8c0]">
              {rows.length} total entries
              {currentUser?.name ? ` • ${currentUser.name}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3f3849]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actions, users, IPs…"
              className="h-10 w-full rounded-[6px] border border-[#23252a] bg-[#010102] pl-9 pr-4 text-[14px] text-white placeholder-[#3f3849] outline-none transition-colors focus:border-[#5e6ad2] sm:w-64"
              style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
            />
          </div>

          {/* Filter */}
          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3f3849]" />
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="h-10 w-full appearance-none rounded-[6px] border border-[#23252a] bg-[#010102] pl-9 pr-8 text-[14px] text-white outline-none transition-colors focus:border-[#5e6ad2] sm:w-40"
              style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
            >
              {actions.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3f3849]" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#23252a]">
              {[
                { key: 'action', label: 'Action' },
                { key: 'user', label: 'User' },
                { key: 'ip', label: 'IP Address' },
                { key: 'timestamp', label: 'Timestamp' },
                { key: 'details', label: 'Details' },
              ].map((col) => (
                <th
                  key={col.key}
                  onClick={() => toggleSort(col.key)}
                  className="cursor-pointer select-none px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.25px] text-[#bdb8c0] transition-colors hover:text-white"
                  style={{ fontFamily: "'Rubik', -apple-system, system-ui, sans-serif" }}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {sortKey === col.key && (
                      <SortIcon className="h-3.5 w-3.5 text-[#5e6ad2]" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {filtered.map((entry, idx) => {
                const ActionIcon = getActionIcon(entry?.action);
                const actionColor = getActionColor(entry?.action);
                const isCurrentUser =
                  currentUser?.name &&
                  entry?.user &&
                  String(entry.user).toLowerCase() === String(currentUser.name).toLowerCase();

                return (
                  <motion.tr
                    key={`${entry?.id ?? idx}-${entry?.timestamp ?? idx}`}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.25, delay: idx * 0.03 }}
                    className="group border-b border-[#23252a] transition-colors hover:bg-[#1a1a1e]"
                  >
                    {/* Action */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-[8px]"
                          style={{ backgroundColor: `${actionColor}18` }}
                        >
                          <ActionIcon className="h-4 w-4" style={{ color: actionColor }} />
                        </div>
                        <span className="text-[14px] font-medium capitalize text-white">
                          {entry?.action ?? '—'}
                        </span>
                      </div>
                    </td>

                    {/* User */}
                    <td className="px-6 py-4">
                      <span
                        className={`text-[14px] ${
                          isCurrentUser ? 'font-semibold text-[#5e6ad2]' : 'text-[#bdb8c0]'
                        }`}
                      >
                        {entry?.user ?? '—'}
                      </span>
                    </td>

                    {/* IP */}
                    <td className="px-6 py-4">
                      <code className="rounded-[4px] bg-[#010102] px-2 py-1 text-[12px] text-[#9dc1f5]">
                        {entry?.ip ?? '—'}
                      </code>
                    </td>

                    {/* Timestamp */}
                    <td className="px-6 py-4">
                      <span className="text-[14px] text-[#bdb8c0]">
                        {formatTimestamp(entry?.timestamp)}
                      </span>
                    </td>

                    {/* Details */}
                    <td className="px-6 py-4">
                      <span className="line-clamp-1 text-[14px] text-[#3f3849]">
                        {entry?.details ?? '—'}
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center px-6 py-14 text-center"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[12px] bg-[#1f1633]">
            <RefreshCw className="h-6 w-6 text-[#3f3849]" />
          </div>
          <p className="text-[16px] font-medium text-white">No audit entries found</p>
          <p className="mt-1 text-[14px] text-[#3f3849]">
            Try adjusting your search or filter criteria.
          </p>
        </motion.div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#23252a] px-6 py-4">
        <span className="text-[12px] text-[#3f3849]">
          Showing {filtered.length} of {rows.length} entries
        </span>
        <span className="text-[12px] text-[#3f3849]">
          Last updated {new Date().toLocaleTimeString('en-US', { hour12: false })}
        </span>
      </div>
    </motion.div>
  );
}
