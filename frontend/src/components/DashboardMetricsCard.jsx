import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Activity, Server, AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { apiGet } from '../config/api';

const metricConfig = {
  threats: {
    label: 'Active Threats',
    icon: AlertTriangle,
    color: '#ef4444',
    format: (v) => v?.toLocaleString?.() ?? '0',
  },
  blocked: {
    label: 'Blocked Attacks',
    icon: Shield,
    color: '#5e6ad2',
    format: (v) => v?.toLocaleString?.() ?? '0',
  },
  uptime: {
    label: 'System Uptime',
    icon: Server,
    color: '#27a644',
    format: (v) => (typeof v === 'number' ? `${v.toFixed(2)}%` : '99.99%'),
  },
  load: {
    label: 'System Load',
    icon: Activity,
    color: '#f59e0b',
    format: (v) => (typeof v === 'number' ? `${v.toFixed(1)}%` : '0%'),
  },
};

function TrendBadge({ trend }) {
  if (!trend || trend === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[#62666d]" style={{ fontFamily: 'Linear Text, Inter, Helvetica, Arial, sans-serif', fontSize: 12, fontWeight: 500 }}>
        <Minus size={12} />
        0%
      </span>
    );
  }
  const isUp = trend > 0;
  const Icon = isUp ? TrendingUp : TrendingDown;
  const color = isUp ? '#ef4444' : '#27a644';
  return (
    <span className="inline-flex items-center gap-1" style={{ color, fontFamily: 'Linear Text, Inter, Helvetica, Arial, sans-serif', fontSize: 12, fontWeight: 500 }}>
      <Icon size={12} />
      {Math.abs(trend)}%
    </span>
  );
}

function MetricTile({ keyName, value, trend, index }) {
  const config = metricConfig[keyName] || metricConfig.load;
  const Icon = config.icon;
  const displayValue = config.format(value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.08, ease: 'easeOut' }}
      whileHover={{ y: -3, boxShadow: `0 8px 32px ${config.color}22`, transition: { type: 'spring', stiffness: 300 } }}
      className="relative flex flex-col justify-between p-5 overflow-hidden"
      style={{
        backgroundColor: '#0f1011',
        border: '1px solid #23252a',
        borderRadius: 16,
        minHeight: 128,
        transition: 'border-color 0.2s',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = `${config.color}55`)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#23252a')}
    >
      {/* Subtle corner glow */}
      <div className="absolute top-0 right-0 pointer-events-none"
        style={{ width: 80, height: 80,
          background: `radial-gradient(circle at top right, ${config.color}18 0%, transparent 70%)` }} />

      <div className="flex items-center justify-between">
        <span
          className="uppercase tracking-wide"
          style={{
            fontFamily: 'Linear Text, Inter, Helvetica, Arial, sans-serif',
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.09em',
            color: '#8a8f98',
          }}
        >
          {config.label}
        </span>
        <div
          className="flex items-center justify-center"
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: `${config.color}18`,
            border: `1px solid ${config.color}30`,
          }}
        >
          <Icon size={15} style={{ color: config.color }} />
        </div>
      </div>

      <div className="flex items-end justify-between mt-4">
        <span
          style={{
            fontFamily: 'Linear Display, Inter, Helvetica, Arial, sans-serif',
            fontSize: 34,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: '-1.5px',
            color: '#f7f8f8',
          }}
        >
          {displayValue}
        </span>
        <TrendBadge trend={trend} />
      </div>
    </motion.div>
  );
}

export default function DashboardMetricsCard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchMetrics() {
      try {
        setLoading(true);
        setError(null);
        const data = await apiGet('/api/dashboard/metrics');
        if (!cancelled) {
          setMetrics(data ?? {});
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Failed to load metrics');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchMetrics();
    const id = setInterval(fetchMetrics, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const keys = ['threats', 'blocked', 'uptime', 'load'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="w-full"
    >
      <div className="flex items-center justify-between mb-4">
        <h3
          style={{
            fontFamily: 'Linear Display, Inter, Helvetica, Arial, sans-serif',
            fontSize: 20,
            fontWeight: 600,
            lineHeight: 1.25,
            letterSpacing: '-0.4px',
            color: '#f7f8f8',
          }}
        >
          IDS Health
        </h3>
        <span
          className="inline-flex items-center gap-2"
          style={{
            fontFamily: 'Linear Text, Inter, Helvetica, Arial, sans-serif',
            fontSize: 12,
            fontWeight: 500,
            color: '#8a8f98',
          }}
        >
          <span
            className="inline-block rounded-full"
            style={{
              width: 6,
              height: 6,
              backgroundColor: '#27a644',
            }}
          />
          Live
        </span>
      </div>

      {loading && !metrics ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {keys.map((k, i) => (
            <div
              key={k}
              className="animate-pulse"
              style={{
                backgroundColor: '#0f1011',
                border: '1px solid #23252a',
                borderRadius: 16,
                minHeight: 128,
              }}
            />
          ))}
        </div>
      ) : error ? (
        <div
          className="flex items-center justify-center p-6"
          style={{
            backgroundColor: '#0f1011',
            border: '1px solid #23252a',
            borderRadius: 16,
          }}
        >
          <span
            style={{
              fontFamily: 'Linear Text, Inter, Helvetica, Arial, sans-serif',
              fontSize: 14,
              color: '#ef4444',
            }}
          >
            {error}
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {keys.map((key, i) => (
            <MetricTile
              key={key}
              keyName={key}
              value={metrics?.[key]}
              trend={metrics?.[`${key}Trend`]}
              index={i}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
