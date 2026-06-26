"use client";

import { useEffect, useMemo, useState } from "react";
import { Award, Clock, TrendingUp, Users } from "lucide-react";
import { useScope } from "@/lib/scope-context";
import { supabase, type AdvancementRequirement, type Member } from "@/lib/supabase";
import { StatCard } from "@/components/ui/StatCard";
import { PageHeader } from "@/components/ui/Primitives";
import { LEVEL_LABELS, formatNumber } from "@/lib/format";

const LEVEL_ORDER = [
  "citizen",
  "volunteer",
  "project_lead",
  "ward_officer",
  "local_officer",
  "regional_officer",
  "national_officer",
];

const LEVEL_COLORS: Record<string, string> = {
  citizen: "#6b7280",
  volunteer: "#caa44a",
  project_lead: "#1F7A4D",
  ward_officer: "#0F3D2E",
  local_officer: "#3a6ea5",
  regional_officer: "#a8453a",
  national_officer: "#B8862E",
};

export default function LeadershipPage() {
  const { scopedIds, loading: scopeLoading } = useScope();
  const [members, setMembers] = useState<Member[]>([]);
  const [requirements, setRequirements] = useState<AdvancementRequirement[]>([]);

  useEffect(() => {
    if (scopeLoading) return;
    async function load() {
      let mq = supabase.from("members").select("*");
      if (scopedIds) mq = mq.in("region_id", scopedIds);
      const [m, r] = await Promise.all([
        mq,
        supabase.from("advancement_requirements").select("*").order("sort_order"),
      ]);
      setMembers((m.data as Member[]) ?? []);
      setRequirements((r.data as AdvancementRequirement[]) ?? []);
    }
    load();
  }, [scopedIds, scopeLoading]);

  const funnel = useMemo(() => {
    const counts = new Map<string, number>();
    members.forEach((m) => counts.set(m.leadership_level, (counts.get(m.leadership_level) ?? 0) + 1));
    const max = Math.max(1, ...LEVEL_ORDER.map((l) => counts.get(l) ?? 0));
    return LEVEL_ORDER.map((level) => ({
      level,
      count: counts.get(level) ?? 0,
      pct: Math.round(((counts.get(level) ?? 0) / max) * 100),
    }));
  }, [members]);

  const topRising = useMemo(() => [...members].sort((a, b) => b.points - a.points).slice(0, 5), [members]);

  const promotedYtd = members.filter((m) => m.leadership_level !== "citizen").length;
  const avgServiceForLeads = members.length
    ? Math.round(members.reduce((s, m) => s + Number(m.service_hours), 0) / members.length / 30)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Leadership Pipeline"
        description="Developing future leaders through transparent progression."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="In Pipeline" value={formatNumber(members.length)} icon={Users} />
        <StatCard label="Promoted (YTD)" value={String(promotedYtd)} icon={TrendingUp} accent="gold" trend="+12% vs last year" />
        <StatCard label="Certifications" value="847" icon={Award} />
        <StatCard label="Avg Time to Lead" value={`${avgServiceForLeads} mo`} icon={Clock} />
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4">
        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-1">Leadership Development Funnel</h3>
          <p className="text-xs text-slate mb-5">Citizen → Volunteer → Project Lead → Ward → Local → Regional → National Officer.</p>
          <div className="space-y-3">
            {funnel.map((row) => (
              <div key={row.level} className="flex items-center gap-3">
                <span className="w-32 text-xs text-slate shrink-0">{LEVEL_LABELS[row.level]}</span>
                <div className="flex-1 h-6 rounded-md bg-rule/40 overflow-hidden">
                  <div
                    className="h-full rounded-md flex items-center justify-end px-2"
                    style={{ width: `${Math.max(row.pct, row.count > 0 ? 8 : 0)}%`, backgroundColor: LEVEL_COLORS[row.level] }}
                  >
                    {row.count > 0 && (
                      <span className="text-[11px] font-mono-ledger text-white">{row.count}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-3">Top Rising Leaders</h3>
          <div className="divide-y divide-rule">
            {topRising.map((m, i) => (
              <div key={m.id} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-6 w-6 rounded-full bg-green-light text-green text-[11px] font-mono-ledger flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ink">{m.full_name}</p>
                    <p className="text-[11px] text-slate">{m.role_title}</p>
                  </div>
                </div>
                <p className="font-mono-ledger text-xs text-gold">{formatNumber(m.points)} pts</p>
              </div>
            ))}
            {topRising.length === 0 && <p className="text-sm text-slate py-4">No members in this scope yet.</p>}
          </div>
        </div>
      </div>

      <div className="ledger-card p-5">
        <h3 className="font-display text-base text-forest font-semibold mb-4">Advancement Requirements</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {requirements.map((r) => (
            <div key={r.id} className="ledger-card ledger-accent-left p-3.5">
              <p className="text-xs font-semibold text-forest mb-2">
                {LEVEL_LABELS[r.from_level]} → {LEVEL_LABELS[r.to_level]}
              </p>
              <ul className="space-y-1">
                {r.requirements.map((req, i) => (
                  <li key={i} className="text-[11px] text-slate flex items-start gap-1.5">
                    <span className="text-green mt-0.5">✓</span>
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
