export const usd = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const signedUsd = (n: number) => `${n > 0 ? '+' : n < 0 ? '-' : ''}${usd(Math.abs(n))}`;
export const signedPct = (n: number) => `${n > 0 ? '+' : n < 0 ? '-' : ''}${Math.abs(n).toFixed(3)}%`;
export const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
