import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Wifi, WifiOff, AlertTriangle, Maximize2, RefreshCw } from 'lucide-react';

// CameraFeedSection — Monitor live activity near protected areas directly from dashboard.
// Linear.app-inspired dark theme: canvas #010102, surface #0f1011, accent #5e6ad2, hairline #23252a.

const CAMERAS = [
  { id: 'cam-01', label: 'Perimeter Gate A', status: 'online', zone: 'Zone 1' },
  { id: 'cam-02', label: 'Server Room Hall', status: 'online', zone: 'Zone 2' },
  { id: 'cam-03', label: 'Loading Dock', status: 'offline', zone: 'Zone 3' },
  { id: 'cam-04', label: 'Executive Floor', status: 'alert', zone: 'Zone 4' },
];

function getStatusDot(status) {
  switch (status) {
    case 'online':
      return { bg: '#27a644', shadow: '0 0 6px rgba(39,166,68,0.6)' };
    case 'offline':
      return { bg: '#8a8f98', shadow: 'none' };
    case 'alert':
      return { bg: '#e5484d', shadow: '0 0 6px rgba(229,72,77,0.6)' };
    default:
      return { bg: '#8a8f98', shadow: 'none' };
  }
}

function getStatusIcon(status) {
  switch (status) {
    case 'online':
      return <Wifi size={12} strokeWidth={2.5} />;
    case 'offline':
      return <WifiOff size={12} strokeWidth={2.5} />;
    case 'alert':
      return <AlertTriangle size={12} strokeWidth={2.5} />;
    default:
      return <Wifi size={12} strokeWidth={2.5} />;
  }
}

function getStatusLabel(status) {
  switch (status) {
    case 'online':
      return 'Live';
    case 'offline':
      return 'Offline';
    case 'alert':
      return 'Alert';
    default:
      return 'Unknown';
  }
}

function SimulatedFeed({ status, label }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.clientWidth;
    let h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const draw = () => {
      tRef.current += 1;
      const t = tRef.current;
      ctx.clearRect(0, 0, w, h);

      // Background
      ctx.fillStyle = status === 'offline' ? '#0a0a0b' : '#0b0c0e';
      ctx.fillRect(0, 0, w, h);

      if (status === 'offline') {
        // Static noise
        for (let i = 0; i < 1200; i++) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          const gray = Math.floor(Math.random() * 40 + 10);
          ctx.fillStyle = `rgb(${gray},${gray},${gray})`;
          ctx.fillRect(x, y, 2, 2);
        }
        // Offline stripe
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(0, h * 0.42, w, h * 0.16);
        ctx.fillStyle = '#8a8f98';
        ctx.font = '600 14px "Linear Text", Inter, Helvetica, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Signal Lost', w / 2, h / 2);
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      if (status === 'alert') {
        // Pulsing red tint
        const pulse = 0.08 + 0.06 * Math.sin(t * 0.08);
        ctx.fillStyle = `rgba(229,72,77,${pulse})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Subtle grid
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      const step = 40;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Moving shapes to simulate activity
      const cx = w * 0.5 + Math.sin(t * 0.015) * w * 0.25;
      const cy = h * 0.5 + Math.cos(t * 0.012) * h * 0.15;
      const r = 18 + Math.sin(t * 0.02) * 4;

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = status === 'alert' ? 'rgba(229,72,77,0.25)' : 'rgba(94,106,210,0.18)';
      ctx.fill();
      ctx.strokeStyle = status === 'alert' ? 'rgba(229,72,77,0.45)' : 'rgba(94,106,210,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Crosshair
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy);
      ctx.lineTo(cx + 28, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 28);
      ctx.lineTo(cx, cy + 28);
      ctx.stroke();

      // Scanline
      const scanY = (t * 0.6) % (h + 40) - 20;
      ctx.fillStyle = 'rgba(255,255,255,0.02)';
      ctx.fillRect(0, scanY, w, 2);

      // Timestamp
      const now = new Date();
      const ts = now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
      ctx.fillStyle = 'rgba(247,248,248,0.55)';
      ctx.font = '500 11px "Linear Mono", "SF Mono", Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(ts, 10, 8);

      // Label
      ctx.fillStyle = 'rgba(247,248,248,0.45)';
      ctx.font = '500 11px "Linear Text", Inter, Helvetica, Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(label, w - 10, 8);

      rafRef.current = requestAnimationFrame(draw);
    };

    draw();

    const onResize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', onResize);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [status, label]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
}

export default function CameraFeedSection() {
  const [activeId, setActiveId] = useState(CAMERAS[0]?.id ?? null);
  const [refreshing, setRefreshing] = useState(false);

  const activeCamera = CAMERAS.find((c) => c.id === activeId) ?? CAMERAS[0];

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="w-full"
      style={{ fontFamily: '"Linear Text", Inter, Helvetica, Arial, sans-serif' }}
    >
      <div
        className="rounded-xl border"
        style={{
          backgroundColor: '#0f1011',
          borderColor: '#23252a',
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: '#23252a' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center rounded-md"
              style={{
                width: 32,
                height: 32,
                backgroundColor: 'rgba(94,106,210,0.12)',
                color: '#5e6ad2',
              }}
            >
              <Camera size={16} strokeWidth={2} />
            </div>
            <div>
              <h3
                className="text-base font-semibold"
                style={{
                  fontFamily: '"Linear Display", Inter, Helvetica, Arial, sans-serif',
                  color: '#f7f8f8',
                  letterSpacing: '-0.4px',
                }}
              >
                Camera Feeds
              </h3>
              <p className="text-xs" style={{ color: '#8a8f98' }}>
                Live surveillance near protected areas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              className="inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: '#141516',
                color: '#d0d6e0',
                border: '1px solid #23252a',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#18191a';
                e.currentTarget.style.borderColor = '#34343a';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#141516';
                e.currentTarget.style.borderColor = '#23252a';
              }}
            >
              <RefreshCw
                size={13}
                strokeWidth={2}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: '#141516',
                color: '#d0d6e0',
                border: '1px solid #23252a',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#18191a';
                e.currentTarget.style.borderColor = '#34343a';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#141516';
                e.currentTarget.style.borderColor = '#23252a';
              }}
            >
              <Maximize2 size={13} strokeWidth={2} />
              Expand
            </button>
          </div>
        </div>

        {/* Main feed */}
        <div className="px-5 pt-4 pb-3">
          <div
            className="relative w-full overflow-hidden rounded-lg"
            style={{
              aspectRatio: '16 / 9',
              backgroundColor: '#0a0a0b',
              border: '1px solid #23252a',
            }}
          >
            {activeCamera ? (
              <SimulatedFeed status={activeCamera.status} label={activeCamera.label} />
            ) : null}

            {/* Overlay badges */}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'rgba(0,0,0,0.55)',
                  color: '#f7f8f8',
                  backdropFilter: 'blur(6px)',
                }}
              >
                <span
                  className="inline-block rounded-full"
                  style={{
                    width: 7,
                    height: 7,
                    backgroundColor: getStatusDot(activeCamera?.status).bg,
                    boxShadow: getStatusDot(activeCamera?.status).shadow,
                  }}
                />
                {getStatusLabel(activeCamera?.status)}
              </span>
              {activeCamera?.status === 'alert' ? (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(229,72,77,0.15)',
                    color: '#e5484d',
                    border: '1px solid rgba(229,72,77,0.35)',
                  }}
                >
                  <AlertTriangle size={11} strokeWidth={2.5} />
                  Motion detected
                </span>
              ) : null}
            </div>

            {/* Bottom bar */}
            <div
              className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-3 py-2"
              style={{
                background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent)',
              }}
            >
              <span
                className="text-xs font-medium"
                style={{ color: 'rgba(247,248,248,0.7)' }}
              >
                {activeCamera?.label ?? '—'}
              </span>
              <span className="text-[11px]" style={{ color: 'rgba(247,248,248,0.45)' }}>
                {activeCamera?.zone ?? '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Camera selector */}
        <div className="px-5 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(CAMERAS ?? []).map((cam) => {
              const isActive = cam.id === activeId;
              const dot = getStatusDot(cam.status);
              return (
                <motion.button
                  key={cam.id}
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                  onClick={() => setActiveId(cam.id)}
                  className="relative flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition-all duration-200"
                  style={{
                    backgroundColor: isActive ? '#18191a' : '#141516',
                    borderColor: isActive ? '#5e6ad2' : '#23252a',
                    boxShadow: isActive ? '0 0 0 1px rgba(94,106,210,0.35)' : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = '#18191a';
                      e.currentTarget.style.borderColor = '#34343a';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = '#141516';
                      e.currentTarget.style.borderColor = '#23252a';
                    }
                  }}
                >
                  <div className="flex items-center gap-2 w-full">
                    <span
                      className="inline-flex items-center justify-center rounded-md"
                      style={{
                        width: 28,
                        height: 28,
                        backgroundColor:
                          cam.status === 'alert'
                            ? 'rgba(229,72,77,0.12)'
                            : 'rgba(94,106,210,0.10)',
                        color: cam.status === 'alert' ? '#e5484d' : '#5e6ad2',
                      }}
                    >
                      {getStatusIcon(cam.status)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-xs font-medium truncate"
                        style={{ color: '#f7f8f8' }}
                      >
                        {cam.label}
                      </p>
                      <p className="text-[11px] truncate" style={{ color: '#8a8f98' }}>
                        {cam.zone}
                      </p>
                    </div>
                    <span
                      className="shrink-0 rounded-full"
                      style={{
                        width: 7,
                        height: 7,
                        backgroundColor: dot.bg,
                        boxShadow: dot.shadow,
                      }}
                    />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
