// Clock text: 1:05:00 · 10:00 · 0:09.4 (tenths in the last 10 seconds).
// Seconds are always rounded down, so the display never skips a number.
export function formatClock(ms) {
  const safe = Math.max(0, ms);
  if (safe < 10000) {
    const tenths = Math.floor(safe / 100);
    return `0:0${Math.floor(tenths / 10)}.${tenths % 10}`;
  }
  const total = Math.floor(safe / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const ss = String(total % 60).padStart(2, "0");
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${ss}`;
  return `${m}:${ss}`;
}
