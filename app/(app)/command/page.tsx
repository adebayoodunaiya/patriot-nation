"use client";

import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Award, Boxes, CircleDot, FolderKanban, Globe2, Landmark, Users } from "lucide-react";
import { useScope } from "@/lib/scope-context";
import { supabase, type Member, type Project, type Region } from "@/lib/supabase";
import { StatCard } from "@/components/ui/StatCard";
import { PageHeader, ProgressBar, StatusBadge } from "@/components/ui/Primitives";
import { CATEGORY_LABELS, LEVEL_LABELS, MEMBER_TYPE_LABELS, formatNaira, formatNumber } from "@/lib/format";

const SCOPE_CARDS: { type: Region["type"]; label: string; icon: typeof Globe2 }[] = [
  { type: "national", label: "National Command", icon: Globe2 },
  { type: "state", label: "State Command", icon: Landmark },
  { type: "lga", label: "LGA Command", icon: Boxes },
  { type: "ward", label: "Ward Command", icon: CircleDot },
];

const TYPE_COLORS: Record<string, string> = {
  individual: "#6b7280",
  volunteer: "#1F7A4D",
  leadership: "#0F3D2E",
  corporate: "#3a6ea5",
  diaspora: "#b8862e",
};

export default function CommandPage() {
  const { scopedIds, selectedRegion, regions, loading: scopeLoading } = useScope();
  const [members, setMembers] = useState<Member[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    if (scopeLoading) return;
    async function load() {
      let mq = supabase.from("members").select("*");
      let pq = supabase.from("projects").select("*");
      if (scopedIds) {
        mq = mq.in("region_id", scopedIds);
        pq = pq.in("region_id", scopedIds);
      }
      const [m, p] = await Promise.all([mq, pq]);
      setMembers((m.data as Member[]) ?? []);
      setProjects((p.data as Project[]) ?? []);
    }
    load();
  }, [scopedIds, scopeLoading]);

  const counts = useMemo(() => {
    const byType: Record<Region["type"], number> = { national: 0, state: 0, lga: 0, ward: 0 };
    regions.forEach((r) => (byType[r.type] += 1));
    return byType;
  }, [regions]);

  const projectsByCategory = useMemo(() => {
    const map = new Map<string, number>();
    projects.forEach((p) => map.set(p.category, (map.get(p.category) ?? 0) + 1));
    return Array.from(map.entries()).map(([category, count]) => ({
      name: CATEGORY_LABELS[category] ?? category,
      count,
    }));
  }, [projects]);

  const membersByType = useMemo(() => {
    const map = new Map<string, number>();
    members.forEach((m) => map.set(m.member_type, (map.get(m.member_type) ?? 0) + 1));
    return Array.from(map.entries()).map(([type, value]) => ({
      name: MEMBER_TYPE_LABELS[type] ?? type,
      value,
      color: TYPE_COLORS[type] ?? "#6b7280",
    }));
  }, [members]);

  const certSpread = useMemo(() => {
    const map = new Map<string, number>();
    members.forEach((m) => map.set(m.leadership_level, (map.get(m.leadership_level) ?? 0) + 1));
    return Array.from(map.entries()).map(([level, count]) => ({
      name: LEVEL_LABELS[level] ?? level,
      count,
    }));
  }, [members]);

  const budget = projects.reduce((s, p) => s + Number(p.budget), 0);
  const spent = projects.reduce((s, p) => s + Number(p.spent), 0);
  const beneficiaries = projects.reduce((s, p) => s + p.beneficiaries, 0);
  const completed = projects.filter((p) => p.status === "completed").length;
  const active = projects.filter((p) => p.status === "in_progress").length;
  const utilization = budget > 0 ? Math.round((spent / budget) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Patriot Trust"
        title="Digital Command Structure"
        description="Rear-line intelligence for every level of the Patriot Trust."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SCOPE_CARDS.map((c) => {
          const isCurrent = selectedRegion ? selectedRegion.type === c.type : c.type === "national";
          return (
            <div
              key={c.type}
              className={`ledger-card p-4 ${isCurrent ? "ring-2 ring-green" : ""}`}
            >
              <c.icon size={18} className="text-green mb-2" strokeWidth={1.75} />
              <p className="text-sm font-semibold text-forest">{c.label}</p>
              <p className="text-[11px] text-slate mt-0.5">
                {c.type === "national" ? "All Nigeria" : `${formatNumber(counts[c.type])} ${c.label.split(" ")[0]}s`}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <StatCard label="Members" value={formatNumber(members.length)} icon={Users} />
        <StatCard label="Projects" value={formatNumber(projects.length)} icon={FolderKanban} />
        <StatCard label="Active" value={String(active)} accent="gold" />
        <StatCard label="Completed" value={String(completed)} />
        <StatCard label="Budget" value={formatNaira(budget)} icon={Award} accent="gold" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-3">Projects by Category</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={projectsByCategory} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 11, fill: "#5d685f" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#E4DFD2", fontSize: 12 }} />
              <Bar dataKey="count" fill="#1F7A4D" radius={[0, 4, 4, 0]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-3">Members by Type</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={membersByType} dataKey="value" nameKey="name" innerRadius={40} outerRadius={70} paddingAngle={2}>
                {membersByType.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#E4DFD2", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-3">Certification Spread</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={certSpread} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 10, fill: "#5d685f" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#E4DFD2", fontSize: 12 }} />
              <Bar dataKey="count" fill="#B8862E" radius={[0, 4, 4, 0]} barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-3">Members in Scope</h3>
          <div className="divide-y divide-rule max-h-80 overflow-y-auto">
            {members.slice(0, 10).map((m) => (
              <div key={m.id} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-ink">{m.full_name}</p>
                  <p className="text-[11px] text-slate">{MEMBER_TYPE_LABELS[m.member_type]}</p>
                </div>
                <p className="font-mono-ledger text-xs text-green">{formatNumber(m.points)} pts</p>
              </div>
            ))}
            {members.length === 0 && <p className="text-sm text-slate py-4">No members in this scope.</p>}
          </div>
        </div>

        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-3">Projects in Scope</h3>
          <div className="divide-y divide-rule max-h-80 overflow-y-auto">
            {projects.slice(0, 10).map((p) => (
              <div key={p.id} className="py-2.5">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-ink">{p.title}</p>
                  <StatusBadge status={p.status} />
                </div>
                <ProgressBar value={p.progress_pct} />
              </div>
            ))}
            {projects.length === 0 && <p className="text-sm text-slate py-4">No projects in this scope.</p>}
          </div>
        </div>
      </div>

      <div className="ledger-card p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-display text-base text-forest font-semibold">Budget Accountability</h3>
          <span className="font-mono-ledger text-xs text-slate">{utilization}% utilised</span>
        </div>
        <ProgressBar value={utilization} accent="gold" />
        <p className="text-[11px] text-slate mt-2 font-mono-ledger">
          {formatNaira(budget)} total budget · {formatNaira(spent)} spent · {formatNumber(beneficiaries)} beneficiaries reached
        </p>
      </div>
    </div>
  );
}
