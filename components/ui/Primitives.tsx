import { type LucideIcon } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  // project / generic
  completed: "bg-green-light text-green border-green/20",
  in_progress: "bg-gold-light text-gold border-gold/30",
  approved: "bg-green-light text-green border-green/20",
  proposed: "bg-rule/40 text-slate border-rule",
  // issues
  reported: "bg-gold-light text-gold border-gold/30",
  acknowledged: "bg-[#e7eef3] text-[#3a6ea5] border-[#3a6ea5]/20",
  resolved: "bg-green-light text-green border-green/20",
  // transactions
  verified: "bg-green-light text-green border-green/20",
  pending: "bg-gold-light text-gold border-gold/30",
  // broadcasts
  live: "bg-red-light text-red border-red/30",
  upcoming: "bg-gold-light text-gold border-gold/30",
  archive: "bg-rule/40 text-slate border-rule",
};

const STATUS_LABELS: Record<string, string> = {
  in_progress: "In Progress",
  proposed: "Proposed",
};

export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? "bg-rule/40 text-slate border-rule";
  const label = STATUS_LABELS[status] ?? status.replace(/_/g, " ");
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${style}`}
    >
      {status === "live" ? <span className="h-1.5 w-1.5 rounded-full bg-red animate-pulse" /> : null}
      {label}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div>
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold mb-1">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-[28px] sm:text-[32px] font-semibold text-forest leading-tight">
          {title}
        </h1>
        {description ? <p className="text-sm text-slate mt-1 max-w-xl">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="ledger-card flex flex-col items-center justify-center text-center gap-2 py-14 px-6">
      <Icon size={28} className="text-slate" strokeWidth={1.5} />
      <p className="font-display text-lg text-forest">{title}</p>
      <p className="text-sm text-slate max-w-sm">{description}</p>
    </div>
  );
}

export function ProgressBar({ value, accent = "green" }: { value: number; accent?: "green" | "gold" }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-rule/60 overflow-hidden">
      <div
        className={`h-full rounded-full ${accent === "gold" ? "bg-gold" : "bg-green"}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const base =
    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const styles =
    variant === "primary"
      ? "bg-green text-white hover:bg-forest"
      : variant === "secondary"
      ? "bg-white text-forest border border-rule hover:border-green"
      : "text-forest hover:bg-green-light";
  return (
    <button className={`${base} ${styles}`} {...props}>
      {children}
    </button>
  );
}
