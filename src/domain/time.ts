// Preserve time-only rollover rules; date/clock risks are deliberately not fixed here.
export function timeToday(raw: string, now: number): number | null {
  const m = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
  if (!m) return null;
  const d = new Date(now);
  d.setHours(Number(m[1]), Number(m[2]), Number(m[3] ?? 0), 0);
  let t = d.getTime();
  if (t < now - 60 * 60_000) t += 24 * 60 * 60_000;
  return t;
}

export function countdown(openRaw: string, now: number, expiry: number | null) {
  const d = new Date(now);
  d.setSeconds(0, 0);
  d.setMinutes(Math.floor(d.getMinutes() / 15) * 15 + 15);
  const nextQuarter = d.getTime();
  let opened = timeToday(openRaw, now);
  if (opened !== null && expiry !== null && opened > expiry) opened -= 24 * 60 * 60_000;
  const hasExpiry = expiry !== null;
  const expired = hasExpiry && expiry <= now;
  const target = hasExpiry ? expiry : nextQuarter;
  const remaining = Math.max(0, target - now);
  const mm = Math.floor(remaining / 60000);
  const ss = Math.floor((remaining % 60000) / 1000);
  const span = !hasExpiry ? 15 * 60000 : opened !== null && expiry - opened > 0 ? expiry - opened : null;
  const progress = span ? Math.min(1, Math.max(0, 1 - remaining / span)) : null;
  return { nextQuarter, expiry, hasExpiry, expired, remaining, mm, ss, progress };
}
