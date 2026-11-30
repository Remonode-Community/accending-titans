'use client';

import { useEffect, useState } from 'react';

interface DeliveryCountdownProps {
  dueAt: string;
}

export function DeliveryCountdown({ dueAt }: DeliveryCountdownProps) {
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const deadlineMs = Date.parse(dueAt);
  const validDeadline = Number.isFinite(deadlineMs);

  useEffect(() => {
    if (!validDeadline) return;

    const timer = window.setInterval(() => {
      setRemainingMs(deadlineMs - Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [deadlineMs, validDeadline]);

  if (!validDeadline) {
    return <p role="alert" className="text-xs text-red-600 dark:text-red-300">Delivery deadline is invalid.</p>;
  }

  const expired = remainingMs !== null && remainingMs <= 0;
  const urgent = remainingMs !== null && remainingMs <= 24 * 60 * 60 * 1000;
  const totalSeconds = remainingMs === null ? null : Math.max(0, Math.ceil(remainingMs / 1000));
  const days = totalSeconds === null ? null : Math.floor(totalSeconds / 86400);
  const hours = totalSeconds === null ? null : Math.floor((totalSeconds % 86400) / 3600);
  const minutes = totalSeconds === null ? null : Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds === null ? null : totalSeconds % 60;

  return (
    <div
      aria-live="off"
      className={`rounded-xl px-3 py-2 ${
        urgent
          ? 'border-2 border-red-500 bg-transparent text-red-800 dark:border-red-400 dark:text-red-200'
          : 'border border-emerald-500 bg-transparent text-emerald-900 dark:border-emerald-400 dark:text-emerald-200'
      }`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wide">
        {expired ? 'Delivery deadline passed' : 'Time remaining'}
      </p>
      <p className="mt-1 font-mono text-sm font-bold tabular-nums">
        {totalSeconds === null
          ? 'Starting countdown…'
          : `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`}
      </p>
    </div>
  );
}
