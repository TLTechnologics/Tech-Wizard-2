"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Loader2,
  QrCode,
  Search,
  Upload,
  XCircle,
} from "lucide-react";

interface ValidationResponse {
  validationStatus: "VALID TICKET" | "ALREADY CHECKED IN" | "INVALID TICKET";
  valid?: boolean;
  alreadyCheckedIn?: boolean;
  reason?: string;
  ticket?: {
    id?: string;
    ticketNumber: string;
    visitorName: string;
    collegeName: string;
    courseDepartment?: string;
    visitDate: string;
    displayVisitDate: string;
    checkedInAt?: string | null;
    checkedInBy?: string | null;
  };
}

interface LookupItem {
  id: string;
  ticketNumber: string;
  fullName: string;
  collegeName: string;
  visitDate: string;
  status: string;
}

export function AdminCheckInClient() {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState("");
  const [validating, setValidating] = useState(false);
  const [recording, setRecording] = useState(false);
  const [lastScannedPayload, setLastScannedPayload] = useState<{
    qrPayload?: string;
    ticketNumber?: string;
    method: "QR_SCAN" | "MANUAL_LOOKUP";
  } | null>(null);
  const [result, setResult] = useState<ValidationResponse | null>(null);
  const [recordFeedback, setRecordFeedback] = useState<string | null>(null);

  // Manual visitor search fallback
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupResults, setLookupResults] = useState<LookupItem[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const lastDecodedRef = useRef<string>("");

  const stopCamera = useCallback(() => {
    if (scanTimerRef.current) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const validateTokenOrTicket = useCallback(
    async (params: {
      qrPayload?: string;
      ticketNumber?: string;
      method: "QR_SCAN" | "MANUAL_LOOKUP";
    }) => {
      setValidating(true);
      setRecordFeedback(null);
      setLastScannedPayload(params);
      try {
        const res = await fetch("/api/admin/checkin/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        });
        const data = (await res.json()) as ValidationResponse;
        setResult(data);
      } catch {
        setResult({
          validationStatus: "INVALID TICKET",
          valid: false,
          reason: "Network error while validating ticket.",
        });
      } finally {
        setValidating(false);
      }
    },
    []
  );

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Camera API unavailable in this browser. Use QR image upload or manual Ticket ID entry."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);

      scanTimerRef.current = window.setInterval(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || video.readyState < 2) return;

        const w = video.videoWidth;
        const h = video.videoHeight;
        if (!w || !h) return;

        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(video, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const code = jsQR(imageData.data, w, h, {
          inversionAttempts: "dontInvert",
        });

        if (code?.data && code.data !== lastDecodedRef.current) {
          lastDecodedRef.current = code.data;
          stopCamera();
          void validateTokenOrTicket({
            qrPayload: code.data,
            method: "QR_SCAN",
          });
        }
      }, 250);
    } catch {
      setCameraError(
        "Camera permission denied or no camera available. Use QR image upload or manual search."
      );
      stopCamera();
    }
  };

  const handleQrImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const code = jsQR(imageData.data, img.width, img.height);
        if (code?.data) {
          void validateTokenOrTicket({
            qrPayload: code.data,
            method: "QR_SCAN",
          });
        } else {
          setResult({
            validationStatus: "INVALID TICKET",
            valid: false,
            reason: "No QR code detected in the uploaded image.",
          });
        }
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleConfirmCheckIn = async () => {
    if (!lastScannedPayload) return;
    setRecording(true);
    setRecordFeedback(null);

    try {
      const res = await fetch("/api/admin/checkin/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lastScannedPayload),
      });
      const data = (await res.json()) as {
        validationStatus?: "VALID TICKET" | "ALREADY CHECKED IN" | "INVALID TICKET";
        checkedIn?: boolean;
        error?: string;
        checkIn?: {
          ticketNumber: string;
          visitorName: string;
          checkedInAt: string;
          checkedInBy: string;
        };
        ticket?: ValidationResponse["ticket"];
      };

      if (!res.ok) {
        setResult({
          validationStatus: data.validationStatus || "ALREADY CHECKED IN",
          alreadyCheckedIn: res.status === 409,
          reason: data.error,
          ticket: data.ticket ?? result?.ticket,
        });
        return;
      }

      setRecordFeedback(
        `Check-in confirmed for ${data.checkIn?.visitorName} (${data.checkIn?.ticketNumber}) by ${data.checkIn?.checkedInBy}.`
      );
      setResult((prev) =>
        prev
          ? {
              ...prev,
              validationStatus: "ALREADY CHECKED IN",
              valid: false,
              alreadyCheckedIn: true,
            }
          : null
      );
    } finally {
      setRecording(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = manualInput.trim();
    if (!raw) return;
    if (raw.startsWith("TW27.")) {
      void validateTokenOrTicket({ qrPayload: raw, method: "QR_SCAN" });
    } else {
      void validateTokenOrTicket({
        ticketNumber: raw.toUpperCase(),
        method: "MANUAL_LOOKUP",
      });
    }
  };

  const handleVisitorLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/admin/visitors?mode=lookup&search=${encodeURIComponent(lookupQuery.trim())}`
      );
      const data = (await res.json()) as { items?: LookupItem[] };
      setLookupResults(data.items ?? []);
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Camera & Manual Code Input */}
      <div className="space-y-5 lg:col-span-6">
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Camera QR Code Scanner
              </h2>
              <p className="text-xs text-slate-400">
                Scan digital invitation QR passes on mobile or desktop camera.
              </p>
            </div>
            <div className="flex gap-2">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6AD60] px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-[#E4B83F]"
                >
                  <Camera className="h-4 w-4" />
                  Start Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-950/60 px-3.5 py-2 text-xs font-semibold text-rose-200"
                >
                  <CameraOff className="h-4 w-4" />
                  Stop Camera
                </button>
              )}
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800">
                <Upload className="h-3.5 w-3.5" />
                Scan Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {cameraError && (
            <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-950/40 p-3 text-xs text-amber-200">
              {cameraError}
            </p>
          )}

          <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#0B1220]">
            {cameraActive ? (
              <div className="relative aspect-video w-full">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center p-6 text-center text-xs text-slate-500">
                <QrCode className="mb-2 h-10 w-10 text-slate-600" />
                Click &ldquo;Start Camera&rdquo; to scan a visitor QR code, or
                validate manually below.
              </div>
            )}
          </div>
        </div>

        {/* Direct Ticket ID or Raw QR Payload Validation */}
        <form
          onSubmit={handleManualSubmit}
          className="rounded-xl border border-slate-800 bg-[#0F172A] p-5"
        >
          <h3 className="text-sm font-semibold text-white">
            Validate by Ticket ID or QR Payload
          </h3>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="TW27-D21-XXXX or scanned TW27.token.sig"
              className="flex-1 rounded-lg border border-slate-700 bg-[#0B1220] px-3.5 py-2 text-sm text-white focus:border-[#D6AD60] focus:outline-none"
            />
            <button
              type="submit"
              disabled={validating}
              className="rounded-lg bg-[#D6AD60] px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-[#E4B83F] disabled:opacity-50"
            >
              Validate
            </button>
          </div>
        </form>
      </div>

      {/* Right: Validation Result & Manual Visitor Search */}
      <div className="space-y-5 lg:col-span-6">
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <h2 className="text-sm font-semibold text-white">
            Verification & Check-In Status
          </h2>

          {recordFeedback && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/50 p-3 text-xs font-medium text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{recordFeedback}</span>
            </div>
          )}

          {validating ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Verifying cryptographic signature & database status...
            </div>
          ) : !result ? (
            <div className="py-12 text-center text-xs text-slate-500">
              Scan a QR pass or select a visitor below to validate entry.
            </div>
          ) : (
            <div
              className={`mt-4 rounded-xl border p-5 ${
                result.validationStatus === "VALID TICKET"
                  ? "border-emerald-500/50 bg-emerald-950/35"
                  : result.validationStatus === "ALREADY CHECKED IN"
                    ? "border-amber-500/50 bg-amber-950/35"
                    : "border-rose-500/50 bg-rose-950/35"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {result.validationStatus === "VALID TICKET" ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                ) : result.validationStatus === "ALREADY CHECKED IN" ? (
                  <AlertTriangle className="h-6 w-6 text-amber-400" />
                ) : (
                  <XCircle className="h-6 w-6 text-rose-400" />
                )}
                <span className="text-lg font-bold tracking-wide text-white">
                  {result.validationStatus}
                </span>
              </div>

              {result.reason && (
                <p className="mt-2 text-xs text-slate-200">{result.reason}</p>
              )}

              {result.ticket && (
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-white/10 bg-[#0B1220]/80 p-4 text-xs">
                  <div>
                    <span className="block text-slate-400">Visitor Name</span>
                    <span className="font-semibold text-white">
                      {result.ticket.visitorName}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Ticket ID</span>
                    <code className="font-mono font-semibold text-[#D6AD60]">
                      {result.ticket.ticketNumber}
                    </code>
                  </div>
                  <div>
                    <span className="block text-slate-400">College</span>
                    <span className="text-slate-200">
                      {result.ticket.collegeName}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Visit Date</span>
                    <span className="font-semibold text-white">
                      {result.ticket.displayVisitDate}
                    </span>
                  </div>
                  {result.ticket.checkedInAt && (
                    <div className="col-span-2 border-t border-slate-800 pt-2 text-amber-200">
                      Checked in at{" "}
                      {new Date(result.ticket.checkedInAt).toLocaleString()}
                      {result.ticket.checkedInBy
                        ? ` by ${result.ticket.checkedInBy}`
                        : ""}
                    </div>
                  )}
                </div>
              )}

              {result.validationStatus === "VALID TICKET" && (
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    disabled={recording}
                    onClick={() => void handleConfirmCheckIn()}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                  >
                    {recording && <Loader2 className="h-4 w-4 animate-spin" />}
                    Confirm & Record Check-In
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Manual Visitor Search Fallback */}
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <h3 className="text-sm font-semibold text-white">
            Manual Visitor Search Fallback
          </h3>
          <form onSubmit={handleVisitorLookup} className="mt-3 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="Search visitor name, college, or ticket ID..."
                className="w-full rounded-lg border border-slate-700 bg-[#0B1220] py-2 pr-3 pl-9 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              disabled={lookupLoading}
              className="rounded-lg border border-slate-700 bg-[#0B1220] px-4 py-2 text-xs font-semibold text-[#D6AD60] hover:border-[#D6AD60]"
            >
              Search
            </button>
          </form>

          {lookupResults.length > 0 && (
            <ul className="mt-3 divide-y divide-slate-800 rounded-lg border border-slate-800 bg-[#0B1220]">
              {lookupResults.map((v) => (
                <li
                  key={v.id}
                  className="flex items-center justify-between px-3 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {v.fullName}{" "}
                      <span className="font-mono text-[#D6AD60]">
                        ({v.ticketNumber})
                      </span>
                    </p>
                    <p className="text-slate-400">
                      {v.collegeName} • {v.visitDate} • {v.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void validateTokenOrTicket({
                        ticketNumber: v.ticketNumber,
                        method: "MANUAL_LOOKUP",
                      })
                    }
                    className="rounded border border-[#D6AD60]/40 px-2.5 py-1 font-semibold text-[#D6AD60] hover:bg-[#D6AD60]/10"
                  >
                    Select
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
