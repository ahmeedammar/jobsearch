export const STATUSES = ["interested", "applied", "interview", "offer", "rejected", "archived"] as const;
export type AppStatus = (typeof STATUSES)[number];

export const STATUS_COLORS: Record<AppStatus, string> = {
  interested: "#818cf8",
  applied: "#38bdf8",
  interview: "#fbbf24",
  offer: "#34d399",
  rejected: "#fb7185",
  archived: "#64748b",
};

export const SOURCES = ["jobicy", "remotive"];
