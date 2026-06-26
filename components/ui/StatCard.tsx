import { type LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  accent = "green",
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  trend?: string;
  accent?: "green" | "gold" | "red";
}) {
  const accentColor =
    accent === "gold" ? "text-gold" : accent === "red" ? "text-red" : "text-green";
  return (
    <div className="ledger-card p-4 flex flex-col gap-2 min-w-0">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate">
          {label}
        </span>
        {Icon ? <Icon size={16} className={accentColor} strokeWidth={1.75} /> : null}
      </div>
      <span className="font-mono-ledger text-2xl font-medium text-ink leading-none truncate">
        {value}
      </span>
      {trend ? (
        <span className="text-[11px] text-slate font-mono-ledger">{trend}</span>
      ) : null}
    </div>
  );
}
