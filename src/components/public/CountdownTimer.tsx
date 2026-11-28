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
      className="inline-grid grid-cols-4 gap-1.5 min-[390px]:gap-2.5 sm:gap-3"
    >
      {units.map((u) => (
        <div
          key={u.label}
          className="flex min-w-[60px] flex-col items-center rounded-lg border border-[#D6AD60]/40 bg-[#09182C]/85 px-2 py-2 min-[375px]:min-w-[68px] min-[375px]:px-2.5 min-[390px]:min-w-[74px] min-[390px]:px-3 min-[390px]:py-2.5 sm:min-w-[78px]"
        >
          <span className="font-wizarding text-lg font-bold tabular-nums text-[#F2CC65] min-[375px]:text-xl min-[390px]:text-2xl">
            {time ? String(u.value).padStart(2, "0") : "--"}
          </span>
          <span className="mt-0.5 text-[9.5px] font-medium uppercase tracking-widest text-[#E8EDF4]/80 sm:text-[10px]">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
