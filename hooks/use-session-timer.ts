"use client";

import { useEffect, useState } from "react";

export function useSessionTimer(enabled: boolean, secondsPerQuestion: number, resetKey: string) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const resetTimeout = window.setTimeout(() => {
      setElapsedSec(0);
    }, 0);

    if (!enabled) {
      return () => window.clearTimeout(resetTimeout);
    }

    const interval = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);

    return () => {
      window.clearTimeout(resetTimeout);
      window.clearInterval(interval);
    };
  }, [enabled, resetKey]);

  const remainingSec = Math.max(secondsPerQuestion - elapsedSec, 0);
  const ratio = secondsPerQuestion > 0 ? (elapsedSec / secondsPerQuestion) * 100 : 0;

  return { elapsedSec, remainingSec, ratio };
}
