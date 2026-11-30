"use client";

import { useEffect, useState } from "react";
import { EVENT_INFO } from "@/lib/constants";

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  started: boolean;
}

function computeRemaining(): TimeRemaining {
  const target = new Date(EVENT_INFO.startDateIso).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, started: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, started: false };
}

export function CountdownTimer() {
  const [time, setTime] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    setTime(computeRemaining());
    const id = window.setInterval(() => {
      setTime(computeRemaining());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const display = time ?? {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    started: false,
  };

  if (display.started) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-[#D6AD60]/50 bg-[#102B4C]/80 px-5 py-2 text-sm font-medium text-[#F2CC65]">
        TECH WIZARD 2027 Is Now Live • 18–24 January 2027
      </div>
    );
  }

  const units = [
    { label: "Days", value: display.days },
    { label: "Hours", value: display.hours },
    { label: "Mins", value: display.minutes },
    { label: "Secs", value: display.seconds },
  ];

  return (
    <div
      aria-label="Countdown to 18 January 2027"
      className="inline-grid grid-cols-4 gap-2 min-[390px]:gap-3 sm:gap-4"
    >
      {units.map((u) => (
        <div
          key={u.label}
          className="relative flex min-w-[64px] flex-col items-center rounded-lg border border-[#D6AD60]/55 bg-[#061121]/82 px-2.5 py-2.5 shadow-[0_10px_28px_rgba(3,8,18,0.65),inset_0_0_16px_rgba(214,173,96,0.08)] backdrop-blur-[2px] min-[375px]:min-w-[72px] min-[390px]:min-w-[80px] min-[390px]:px-3.5 min-[390px]:py-3 sm:min-w-[92px]"
        >
          <span className="pointer-events-none absolute inset-[3px] rounded-[5px] border border-[#D6AD60]/20" />
          <span className="font-wizarding text-xl font-bold tabular-nums text-[#F4EBD5] drop-shadow-[0_2px_8px_rgba(242,204,101,0.28)] min-[375px]:text-2xl sm:text-[1.7rem]">
            {time ? String(u.value).padStart(2, "0") : "--"}
          </span>
          <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#D6AD60]/90 sm:text-[10.5px]">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
