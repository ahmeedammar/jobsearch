export const timeAgo = (iso?: string | null) => {
  if (!iso) return "no date";
  const d = Date.now() - new Date(iso).getTime();
  if (d < 0) return "just now";
  const days = Math.floor(d / 864e5);
  if (days < 1) return `${Math.max(1, Math.floor(d / 36e5))}h ago`;
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
};

export const money = (min?: number | null, max?: number | null, currency?: string | null, period?: string | null) => {
  if (!max) return null;
  const k = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));
  const per = period === "year" ? "/yr" : period ? `/${period[0]}` : "";
  return `${currency ?? ""} ${min ? `${k(min)}–` : ""}${k(max)}${per}`.trim();
};

export const initials = (name: string) =>
  name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
