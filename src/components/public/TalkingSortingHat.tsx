"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Volume2,
  X,
} from "lucide-react";

interface HatMessage {
  id: string;
  sender: "hat" | "user";
  text: string;
  action?: { label: string; href: string } | null;
}

const QUICK_PROMPTS = [
  "What is TECH WIZARD 2027?",
  "When can external college students visit?",
  "How do I register a project?",
  "Show the 7-day schedule",
];

interface SpeechRecognitionAlternative {
  transcript: string;
}
interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResult>;
}
interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function TalkingSortingHat() {
  const [open, setOpen] = useState(false);
  const [dockActive, setDockActive] = useState(false);
  const [hiddenOnAbout, setHiddenOnAbout] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [micSupported, setMicSupported] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [messages, setMessages] = useState<HatMessage[]>([
    {
      id: "welcome",
      sender: "hat",
      text: "Welcome to TECH WIZARD 2027, hosted & organized by LJCCA and AiRA Lab! Ask me about our 7-day schedule, project showcases, or Tech Gallery visitor passes for 21 & 22 January 2027.",
      action: { label: "Explore Tech Gallery", href: "/#tech-gallery" },
    },
  ]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVoiceSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    setMicSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    const onDockToggle = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean }>).detail;
      setDockActive(Boolean(detail?.active));
    };
    const onNavUpdate = (e: Event) => {
      const detail = (e as CustomEvent<{ stationId?: string }>).detail;
      const isAbout = detail?.stationId === "about";
      setHiddenOnAbout(isAbout);
      if (isAbout) setOpen(false);
    };
    window.addEventListener("tw:mobile-dock-toggle", onDockToggle);
    window.addEventListener("tw:nav-update", onNavUpdate);
    return () => {
      window.removeEventListener("tw:mobile-dock-toggle", onDockToggle);
      window.removeEventListener("tw:nav-update", onNavUpdate);
    };
  }, []);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, [stopSpeaking]);

  const speakText = useCallback(
    async (text: string) => {
      if (!voiceEnabled) return;
      stopSpeaking();
      setIsSpeaking(true);

      try {
        const res = await fetch("/api/hat/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });

        const contentType = res.headers.get("content-type") || "";
        if (res.ok && contentType.includes("audio/mpeg")) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audioRef.current = audio;
          audio.onended = () => {
            URL.revokeObjectURL(url);
            setIsSpeaking(false);
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            setIsSpeaking(false);
          };
          await audio.play();
          return;
        }
      } catch {
        // Fall through to browser speech synthesis
      }

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(text);
          const voices = window.speechSynthesis.getVoices();
          const preferred =
            voices.find(
              (v) =>
                v.lang.startsWith("en") &&
                /natural|google uk|daniel|ryan|george|samantha|libby/i.test(
                  v.name
                )
            ) ?? voices.find((v) => v.lang.startsWith("en"));
          if (preferred) utterance.voice = preferred;
          utterance.rate = 0.96;
          utterance.pitch = 0.92;
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // Ignore synthesis error
        }
      }

      setIsSpeaking(false);
    },
    [stopSpeaking, voiceEnabled]
  );

  const askHat = useCallback(
    async (questionText: string, speakReply = true) => {
      const trimmed = questionText.trim();
      if (!trimmed || loading) return;

      const userMsg: HatMessage = {
        id: `u-${Date.now()}`,
        sender: "user",
        text: trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/hat/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: trimmed }),
        });
        const data = (await res.json()) as {
          reply?: string;
          suggestedAction?: { label: string; href: string } | null;
          error?: string;
        };

        const replyText =
          data.reply ||
          data.error ||
          "Please consult our verified event schedule for details.";
        const hatMsg: HatMessage = {
          id: `h-${Date.now()}`,
          sender: "hat",
          text: replyText,
          action: data.suggestedAction ?? null,
        };
        setMessages((prev) => [...prev, hatMsg]);

        if (speakReply && voiceEnabled) {
          void speakText(replyText);
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: "hat",
            text: "I encountered a momentary magical disturbance. Please try asking again.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, speakText, voiceEnabled]
  );

  const toggleListening = () => {
    if (!micSupported) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) return;

    const recognition = new Rec();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      setIsListening(false);
      if (transcript) {
        void askHat(transcript, true);
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  if (hiddenOnAbout) return null;

  return (
    <div
      className={`fixed right-[max(0.875rem,env(safe-area-inset-right))] z-[48] transition-[bottom] duration-200 lg:bottom-5 lg:right-5 ${
        dockActive && !open
          ? "bottom-[calc(5.25rem+env(safe-area-inset-bottom))]"
          : "bottom-[max(1rem,env(safe-area-inset-bottom))]"
      }`}
    >
      {/* Floating Launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Talking Enchanted Hat Guide"
          className="group flex min-h-[44px] items-center gap-3 rounded-full border border-[#D6AD60]/60 bg-[#102B4C] p-1.5 text-left shadow-xl transition-transform hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-[#D6AD60] lg:px-4 lg:py-2.5"
        >
          <div className="animate-hat-float relative flex h-10 w-10 items-center justify-center rounded-full bg-[#740F20] ring-1 ring-[#D6AD60]/60">
            <SortingHatSvg className="h-7 w-7" speaking={isSpeaking} />
          </div>
          <div className="hidden pr-1 lg:block">
            <p className="font-wizarding text-xs font-semibold tracking-wider text-[#F2CC65]">
              Enchanted Hat
            </p>
            <p className="text-[11px] text-[#E8EDF4]/80">Ask Event Guide</p>
          </div>
        </button>
      )}

      {/* Interactive Panel */}
      {open && (
        <div
          role="dialog"
          data-hat-dialog="true"
          aria-label="Enchanted Hat Event Guide"
          className="flex h-[min(540px,80dvh)] w-[min(390px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-[#D6AD60]/50 bg-[#0B192C] text-[#E8EDF4] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#D6AD60]/25 bg-gradient-to-r from-[#740F20] via-[#481226] to-[#102B4C] px-4 py-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#D6AD60]/50 bg-[#102B4C]/80 ${
                  isSpeaking ? "ring-2 ring-[#F2CC65]/80" : ""
                }`}
              >
                <SortingHatSvg className="h-8 w-8" speaking={isSpeaking} />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold tracking-wide text-[#F4EBD5]">
                  Enchanted Sorting Hat
                </h3>
                <p className="text-[11px] text-[#D6AD60]">
                  {isListening
                    ? "Listening to your voice..."
                    : isSpeaking
                      ? "Speaking..."
                      : "Verified TECH WIZARD 2027 Guide"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {isSpeaking ? (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  title="Stop speaking"
                  aria-label="Stop speaking"
                  className="rounded-lg border border-[#D6AD60]/40 bg-[#191919]/60 p-1.5 text-[#F2CC65] hover:bg-[#191919]"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
              ) : (
                voiceSupported && (
                  <button
                    type="button"
                    onClick={() => setVoiceEnabled((v) => !v)}
                    title={voiceEnabled ? "Mute voice replies" : "Enable voice replies"}
                    aria-label="Toggle voice replies"
                    className={`rounded-lg border p-1.5 transition-colors ${
                      voiceEnabled
                        ? "border-[#D6AD60]/40 text-[#F2CC65]"
                        : "border-white/15 text-white/40"
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setOpen(false);
                }}
                aria-label="Close Enchanted Hat"
                className="rounded-lg p-1.5 text-[#E8EDF4]/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="thin-scrollbar flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 leading-relaxed ${
                    m.sender === "user"
                      ? "bg-[#1B5E46] text-[#F4EBD5]"
                      : "border border-[#D6AD60]/25 bg-[#102B4C]/80 text-[#E8EDF4]"
                  }`}
                >
                  <p>{m.text}</p>
                  {m.sender === "hat" && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {m.action && (
                        <Link
                          href={m.action.href}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#D6AD60] px-2.5 py-1 text-xs font-semibold text-[#191919] transition-colors hover:bg-[#F2CC65]"
                        >
                          <Sparkles className="h-3 w-3" />
                          {m.action.label}
                        </Link>
                      )}
                      {voiceEnabled && (
                        <button
                          type="button"
                          onClick={() => void speakText(m.text)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#D6AD60]/30 px-2 py-1 text-[11px] text-[#D6AD60] hover:bg-[#D6AD60]/10"
                        >
                          <Volume2 className="h-3 w-3" />
                          Listen
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs italic text-[#D6AD60]/80">
                Consulting verified event scrolls...
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 bg-[#081322] px-3 py-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => void askHat(qp, voiceEnabled)}
                className="shrink-0 rounded-full border border-[#D6AD60]/30 bg-[#102B4C]/60 px-2.5 py-1 text-[11px] text-[#E8EDF4]/90 hover:border-[#D6AD60] hover:text-[#F2CC65]"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askHat(input, voiceEnabled);
            }}
            className="flex items-center gap-2 border-t border-[#D6AD60]/20 bg-[#0A1728] p-3"
          >
            {micSupported && (
              <button
                type="button"
                onClick={toggleListening}
                aria-label={isListening ? "Stop listening" : "Speak question"}
                title={isListening ? "Stop listening" : "Ask by voice"}
                className={`rounded-lg border p-2 transition-colors ${
                  isListening
                    ? "border-rose-400 bg-rose-500/20 text-rose-300"
                    : "border-[#D6AD60]/30 bg-[#102B4C]/60 text-[#D6AD60] hover:border-[#D6AD60]"
                }`}
              >
                {isListening ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about schedule, tickets, projects..."
              className="min-h-[42px] min-w-0 flex-1 rounded-lg border border-white/15 bg-[#102B4C]/40 px-3 py-2 text-base text-white placeholder:text-white/45 focus:border-[#D6AD60] focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg bg-[#D6AD60] text-[#191919] transition-colors hover:bg-[#F2CC65] disabled:opacity-45"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function SortingHatSvg({
  className,
  speaking,
}: {
  className?: string;
  speaking?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Cone & Curved Tip */}
      <path
        d="M34 8C29 14 25 22 22 33L16 47H48L42 30C39 20 39 14 44 10C40 8 36 8 34 8Z"
        fill="#5D3A24"
        stroke="#D6AD60"
        strokeWidth="1.8"
      />
      {/* Brim */}
      <path
        d="M7 49C18 44 46 44 57 49C53 53 11 53 7 49Z"
        fill="#442919"
        stroke="#D6AD60"
        strokeWidth="1.8"
      />
      {/* Gold Ribbon Band */}
      <path
        d="M20 42C27 40 37 40 44 42"
        stroke="#E4B83F"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Expressive Folds / Eyes */}
      <path
        d="M24 29C27 27 30 28 31 30"
        stroke="#F2CC65"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M35 30C37 28 40 27 42 29"
        stroke="#F2CC65"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Mouth fold animates slightly when speaking */}
      <path
        d={
          speaking
            ? "M25 36C29 39 36 39 40 36"
            : "M26 36C30 37 35 37 39 36"
        }
        stroke="#D6AD60"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
