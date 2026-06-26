export function formatNaira(amount: number): string {
  if (Math.abs(amount) >= 1_000_000) {
    return `\u20a6${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(amount) >= 1_000) {
    return `\u20a6${(amount / 1_000).toFixed(0)}K`;
  }
  return `\u20a6${amount.toFixed(0)}`;
}

export function formatNairaFull(amount: number): string {
  return `\u20a6${amount.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString("en-NG");
}

export function formatHours(n: number): string {
  return `${n.toLocaleString("en-NG", { maximumFractionDigits: 0 })} hrs`;
}

export function timeAgo(iso: string): string {
  const date = new Date(iso);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  const intervals: [number, string][] = [
    [31536000, "yr"],
    [2592000, "mo"],
    [604800, "wk"],
    [86400, "d"],
    [3600, "hr"],
    [60, "min"],
  ];
  for (const [secs, label] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count}${label} ago`;
  }
  return "just now";
}

export const CATEGORY_LABELS: Record<string, string> = {
  water: "Water",
  education: "Education",
  healthcare: "Healthcare",
  technology: "Technology",
  agriculture: "Agriculture",
  infrastructure: "Infrastructure",
  energy: "Energy",
  security: "Security",
  health: "Health",
  transport: "Transport",
};

export const LEVEL_LABELS: Record<string, string> = {
  citizen: "Citizen",
  volunteer: "Volunteer",
  project_lead: "Project Lead",
  ward_officer: "Ward Officer",
  local_officer: "Local Officer",
  regional_officer: "Regional Officer",
  national_officer: "National Officer",
};

export const MEMBER_TYPE_LABELS: Record<string, string> = {
  individual: "Individual",
  volunteer: "Volunteer",
  leadership: "Leadership",
  corporate: "Corporate",
  diaspora: "Diaspora",
};
