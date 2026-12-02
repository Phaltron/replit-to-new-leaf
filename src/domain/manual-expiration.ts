// A manual expiration is dated only when the user enters it. Never roll it forward.
export function dateExpiration(raw: string, now: number): number | null {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
  if (!match) return null;
  const hour = Number(match[1]), minute = Number(match[2]), second = Number(match[3] ?? 0);
  if (hour > 23 || minute > 59 || second > 59 || !Number.isFinite(now)) return null;
  const date = new Date(now);
  date.setHours(hour, minute, second, 0);
  // Reject normalized/nonexistent local times (for example during a DST jump).
  return date.getHours() === hour && date.getMinutes() === minute ? date.getTime() : null;
}

export function readExpiration(raw: string, saved: string): number | null {
  if (!raw || !saved) return null;
  try {
    const value: unknown = JSON.parse(saved);
    if (!value || typeof value !== 'object' || !('raw' in value) || !('at' in value)
      || value.raw !== raw || typeof value.at !== 'number' || !Number.isFinite(value.at)) return null;
    return value.at;
  } catch { return null; }
}
