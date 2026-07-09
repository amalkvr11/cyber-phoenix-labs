import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ScanFace, X, AlertCircle } from "lucide-react";

export default function FaceRecognitionMFAModal({ open, onSubmit, onClose, error }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [captured, setCaptured] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [stream, setStream] = useState(null);
  const [cameraError, setCameraError] = useState(null);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setCaptured(false);
      setProcessing(false);
      setCameraError(null);
      return;
    }
    startCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function startCamera() {
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setCameraError("Unable to access camera. Please allow camera permissions.");
    }
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }

  function handleCapture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCaptured(true);
  }

  function handleRetake() {
    setCaptured(false);
    setProcessing(false);
  }

  async function handleSubmit() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setProcessing(true);
    try {
      const imageData = canvas.toDataURL("image/png");
      await onSubmit?.({ image: imageData });
    } catch (err) {
      // onSubmit errors surface via error prop
    } finally {
      setProcessing(false);
    }
  }

  if (!open) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-[#010102]/80 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal */}
          <motion.div
            className="relative z-10 w-full max-w-md mx-4 rounded-[14px] border border-[#23252a] bg-[#0f1011] shadow-[0_2px_24px_#000A,0_0px_2px_#5e6ad22f] overflow-hidden"
            initial={{ scale: 0.92, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-full bg-[#1f1633] text-[#5e6ad2]">
                  <Shield size={18} />
                </div>
                <div>
                  <h2
                    className="text-[#ffffff] text-[20px] font-semibold leading-[1.25] tracking-[-0.01em]"
                    style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                  >
                    Face Verification
                  </h2>
                  <p
                    className="text-[#bdb8c0] text-[13px] leading-[1.4]"
                    style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                  >
                    Multi-factor authentication
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex items-center justify-center w-8 h-8 rounded-full text-[#bdb8c0] hover:text-[#ffffff] hover:bg-[#23252a] transition-colors duration-200"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Camera / Preview */}
            <div className="px-6 pb-2">
              <div className="relative w-full aspect-[4/3] rounded-[12px] overflow-hidden bg-[#010102] border border-[#23252a]">
                {!captured ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    {/* Overlay frame */}
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute inset-0 border-2 border-[#5e6ad2]/30 rounded-[12px]" />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 border-2 border-dashed border-[#5e6ad2]/60 rounded-full" />
                    </div>
                    {cameraError && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#010102]/90 text-center px-6">
                        <AlertCircle size={32} className="text-[#fa7faa] mb-3" />
                        <p
                          className="text-[#ffffff] text-[14px] font-medium leading-[1.5]"
                          style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                        >
                          {cameraError}
                        </p>
                        <button
                          onClick={startCamera}
                          className="mt-4 px-4 py-2 rounded-[6px] bg-[#1f1633] text-[#ffffff] text-[13px] font-semibold hover:bg-[#2a2045] transition-colors duration-200"
                          style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                        >
                          Retry Camera
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <canvas ref={canvasRef} className="w-full h-full object-cover" />
                )}
              </div>
            </div>

            {/* Error from parent */}
            <AnimatePresence>
              {(error || cameraError) && (
                <motion.div
                  className="px-6 pt-3"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                >
                  <div className="flex items-start gap-2 rounded-[8px] bg-[#1f1633] border border-[#fa7faa]/30 px-3 py-2.5">
                    <AlertCircle size={16} className="text-[#fa7faa] mt-0.5 shrink-0" />
                    <p
                      className="text-[#fa7faa] text-[13px] leading-[1.5]"
                      style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                    >
                      {error || cameraError}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="px-6 py-5 flex items-center gap-3">
              {!captured ? (
                <>
                  <button
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 rounded-[6px] border border-[#23252a] text-[#bdb8c0] text-[14px] font-medium hover:bg-[#1f1633] hover:text-[#ffffff] transition-all duration-200"
                    style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCapture}
                    disabled={!!cameraError}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-[6px] bg-[#150f23] text-[#ffffff] text-[14px] font-bold hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
                    style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                  >
                    <ScanFace size={16} />
                    Capture
                  </motion.button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleRetake}
                    disabled={processing}
                    className="flex-1 px-4 py-2.5 rounded-[6px] border border-[#23252a] text-[#bdb8c0] text-[14px] font-medium hover:bg-[#1f1633] hover:text-[#ffffff] disabled:opacity-40 transition-all duration-200"
                    style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                  >
                    Retake
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    disabled={processing}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-[6px] bg-[#150f23] text-[#ffffff] text-[14px] font-bold hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
                    style={{ fontFamily: "Rubik, -apple-system, system-ui, sans-serif" }}
                  >
                    {processing ? (
                      <span className="inline-block w-4 h-4 border-2 border-[#ffffff]/30 border-t-[#ffffff] rounded-full animate-spin" />
                    ) : (
                      <Shield size={16} />
                    )}
                    {processing ? "Verifying…" : "Verify"}
                  </motion.button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
