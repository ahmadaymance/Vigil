export function clock(time: number, seconds = true) {
  return new Date(time).toISOString().slice(11, seconds ? 19 : 16);
}

export function elapsed(time: number, now: number) {
  const minutes = Math.max(0, Math.floor((now - time) / 60000));
  if (minutes === 0) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}
