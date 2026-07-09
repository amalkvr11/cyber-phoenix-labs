import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Video, VideoOff, Maximize2, Minimize2, AlertTriangle, Wifi } from "lucide-react";

const FONT_BODY = "'Rubik', -apple-system, system-ui, sans-serif";

function FeedCard({ feed, index, isExpanded, onToggleExpand }) {
  const isOnline = feed?.status === "online";
  const hasAlert = feed?.alert === true;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, type: "spring", stiffness: 260, damping: 20 }}
      className="relative overflow-hidden rounded-[14px] border border-[#23252a] bg-[#0f1011] transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
      style={{ fontFamily: FONT_BODY }}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              isOnline ? "bg-[#c2ef4e]" : "bg-[#fa7faa]"
            }`}
          />
          <span className="text-sm font-semibold tracking-tight text-white">
            {feed?.name ?? `Camera ${index + 1}`}
          </span>
          {hasAlert && (
            <span className="flex items-center gap-1 rounded-[4px] bg-[#fa7faa]/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#fa7faa]">
              <AlertTriangle size={10} />
              Alert
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isOnline ? (
            <Wifi size={14} className="text-[#c2ef4e]" />
          ) : (
            <Wifi size={14} className="text-[#fa7faa]" />
          )}
          <button
            onClick={onToggleExpand}
            className="rounded-md p-1 text-[#bdb8c0] transition-colors hover:bg-[#23252a] hover:text-white"
            aria-label={isExpanded ? "Minimize feed" : "Expand feed"}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Video placeholder / feed area */}
      <div className="relative">
        {feed?.src ? (
          <img
            src={feed.src}
            alt={feed?.name ?? `Camera ${index + 1}`}
            className={`w-full object-cover ${isExpanded ? "h-80" : "h-44"} transition-all duration-300`}
            loading="lazy"
          />
        ) : (
          <div
            className={`flex w-full flex-col items-center justify-center bg-[#1f1633] ${
              isExpanded ? "h-80" : "h-44"
            } transition-all duration-300`}
          >
            {isOnline ? (
              <Video size={32} className="mb-2 text-[#5e6ad2]" />
            ) : (
              <VideoOff size={32} className="mb-2 text-[#3f3849]" />
            )}
            <span className="text-xs font-medium text-[#bdb8c0]">
              {isOnline ? "Live Feed" : "Offline"}
            </span>
          </div>
        )}

        {/* Overlay timestamp */}
        {isOnline && (
          <div className="absolute bottom-2 left-2 rounded-[4px] bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            {feed?.timestamp ?? new Date().toLocaleTimeString()}
          </div>
        )}

        {/* Alert overlay stripe */}
        <AnimatePresence>
          {hasAlert && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="absolute right-0 top-0 flex h-full w-1.5 flex-col justify-center"
            >
              <div className="h-full w-full animate-pulse bg-[#fa7faa]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer meta */}
      <div className="flex items-center justify-between px-4 py-2.5">
        <span className="text-[11px] font-medium tracking-wide text-[#3f3849]">
          {feed?.location ?? "—"}
        </span>
        <span
          className={`text-[11px] font-semibold tracking-wide ${
            isOnline ? "text-[#c2ef4e]" : "text-[#fa7faa]"
          }`}
        >
          {isOnline ? "ONLINE" : "OFFLINE"}
        </span>
      </div>
    </motion.div>
  );
}

export default function LiveCameraFeed({ feeds }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const safeFeeds = Array.isArray(feeds) ? feeds : [];

  useEffect(() => {
    // Auto-collapse when feeds list changes length
    setExpandedIndex(null);
  }, [safeFeeds.length]);

  if (safeFeeds.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-[14px] border border-[#23252a] bg-[#0f1011] p-8 text-center"
        style={{ fontFamily: FONT_BODY }}
      >
        <VideoOff size={28} className="mx-auto mb-3 text-[#3f3849]" />
        <p className="text-sm font-medium text-[#bdb8c0]">No camera feeds available.</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3
          className="text-lg font-semibold tracking-tight text-white"
          style={{ fontFamily: FONT_BODY }}
        >
          Live Camera Feeds
        </h3>
        <span className="rounded-[4px] bg-[#1f1633] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#bdb8c0]">
          {safeFeeds.length} {safeFeeds.length === 1 ? "Feed" : "Feeds"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {safeFeeds.map((feed, idx) => (
            <FeedCard
              key={feed?.id ?? idx}
              feed={feed}
              index={idx}
              isExpanded={expandedIndex === idx}
              onToggleExpand={() =>
                setExpandedIndex((prev) => (prev === idx ? null : idx))
              }
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
