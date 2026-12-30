"use client";

import { useEffect, useState } from "react";

export interface CountdownState {
  remainingMs: number;
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
  isExpired: boolean;
}

export function computeCountdown(targetTimeMs: number, nowMs: number): CountdownState {
  const remainingMs = Math.max(0, targetTimeMs - nowMs);
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (value: number) => String(value).padStart(2, "0");

  return {
    remainingMs,
    hours,
    minutes,
    seconds,
    formatted: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
    isExpired: remainingMs <= 0,
  };
}

export function useCountdown(expiresAtIso: string, enabled = true): CountdownState {
  const targetMs = Date.parse(expiresAtIso);
  const safeTargetMs = Number.isFinite(targetMs) ? targetMs : 0;

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!enabled || safeTargetMs <= 0) {
      return;
    }

    const updateNow = () => setNowMs(Date.now());
    updateNow();

    const interval = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= safeTargetMs) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [enabled, safeTargetMs]);

  return computeCountdown(safeTargetMs, nowMs);
}
