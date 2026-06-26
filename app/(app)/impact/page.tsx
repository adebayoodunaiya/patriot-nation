"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BadgeCheck,
  BookOpen,
  Clock,
  Flag,
  Footprints,
  GraduationCap,
  Handshake,
  Lightbulb,
  Shield,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { useScope } from "@/lib/scope-context";
import { supabase, type Badge as BadgeType, type Member, type Project } from "@/lib/supabase";
import { PageHeader } from "@/components/ui/Primitives";
import { formatNumber } from "@/lib/format";

const ICONS: Record<string, typeof Trophy> = {
  footprints: Footprints,
  book: BookOpen,
  users: Users,
  clock: Clock,
  trophy: Trophy,
  shield: Shield,
  star: Star,
  flag: Flag,
  "graduation-cap": GraduationCap,
  "badge-check": BadgeCheck,
  lightbulb: Lightbulb,
  handshake: Handshake,
};

export default function ImpactPage() {
  const { scopedIds, regions, loading: scopeLoading } = useScope();
  const [members, setMembers] = useState<Member[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [badges, setBadges] = useState<BadgeType[]>([]);
  const [unlockedBadgeIds, setUnlockedBadgeIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (scopeLoading) return;
    async function load() {
      let mq = supabase.from("members").select("*");
      let pq = supabase.from("projects").select("*");
      if (scopedIds) {
        mq = mq.in("region_id", scopedIds);
        pq = pq.in("region_id", scopedIds);
      }
      const [m, p, b, mb] = await Promise.all([
        mq,
        pq,
        supabase.from("badges").select("*").order("sort_order"),
        supabase.from("member_badges").select("badge_id"),
      ]);
      setMembers((m.data as Member[]) ?? []);
      setProjects((p.data as Project[]) ?? []);
      setBadges((b.data as BadgeType[]) ?? []);
      setUnlockedBadgeIds(new Set((mb.data ?? []).map((r: { badge_id: string }) => r.badge_id)));
    }
    load();
  }, [scopedIds, scopeLoading]);

  const totalPoints = members.reduce((s, m) => s + m.points, 0);
  const totalHours = members.reduce((s, m) => s + Number(m.service_hours), 0);
  const projectsImpacted = projects.filter((p) => p.status === "completed" || p.status === "in_progress").length;

  const bestWards = useMemo(() => {
    const map = new Map<string, number>();
    members.forEach((m) => {
      if (!m.region_id) return;
      map.set(m.region_id, (map.get(m.region_id) ?? 0) + m.points);
    });
    return Array.from(map.entries())
      .map(([regionId, pts]) => ({ name: regions.find((r) => r.id === regionId)?.name ?? "Unknown", pts }))
      .sort((a, b) => b.pts - a.pts)
      .slice(0, 5);
  }, [members, regions]);

  const topVolunteers = useMemo(
    () => [...members].sort((a, b) => Number(b.service_hours) - Number(a.service_hours)).slice(0, 5),
    [members]
  );

  const bestProjects = useMemo(
    () => [...projects].sort((a, b) => b.beneficiaries - a.beneficiaries).slice(0, 5),
    [projects]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Recognition"
        title="Achievements & Gamification"
        description="Recognition drives participation — every contribution counts."
      />

      <div className="ledger-card p-5 flex flex-wrap items-center gap-8">
        <div className="h-14 w-14 rounded-full bg-green-light text-green flex items-center justify-center">
          <Trophy size={24} />
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate">Community Impact Score</p>
          <p className="text-xs text-slate">Combined impact across all wards and projects</p>
        </div>
        <div className="flex items-center gap-8 ml-auto font-mono-ledger">
          <div>
            <p className="text-xl text-forest">{formatNumber(totalPoints)}</p>
            <p className="text-[10px] text-slate uppercase">Total Points Earned</p>
          </div>
          <div>
            <p className="text-xl text-forest">{formatNumber(Math.round(totalHours))}</p>
            <p className="text-[10px] text-slate uppercase">Service Hours</p>
          </div>
          <div>
            <p className="text-xl text-forest">{projectsImpacted}</p>
            <p className="text-[10px] text-slate uppercase">Projects Impacted</p>
          </div>
        </div>
      </div>

      <div className="ledger-card p-5">
        <h3 className="font-display text-base text-forest font-semibold mb-4">Achievement Badges</h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {badges.map((b) => {
            const Icon = ICONS[b.icon] ?? Award;
            const unlocked = unlockedBadgeIds.has(b.id);
            return (
              <div
                key={b.id}
                className={`ledger-card p-3 flex flex-col items-center text-center gap-1.5 ${unlocked ? "" : "opacity-40"}`}
                title={b.description ?? ""}
              >
                <div className={`h-9 w-9 rounded-full flex items-center justify-center ${unlocked ? "bg-gold-light text-gold" : "bg-rule/40 text-slate"}`}>
                  <Icon size={16} />
                </div>
                <p className="text-[11px] font-medium text-ink leading-tight">{b.name}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <LeaderboardCard title="Best Ward" rows={bestWards.map((w) => ({ label: w.name, value: `${formatNumber(w.pts)} pts` }))} />
        <LeaderboardCard
          title="Top Volunteers"
          rows={topVolunteers.map((m) => ({ label: m.full_name, value: `${Math.round(m.service_hours)} hrs` }))}
        />
        <LeaderboardCard
          title="Best Projects"
          rows={bestProjects.map((p) => ({ label: p.title, value: `${formatNumber(p.beneficiaries)}` }))}
        />
      </div>
    </div>
  );
}

function LeaderboardCard({ title, rows }: { title: string; rows: { label: string; value: string }[] }) {
  return (
    <div className="ledger-card p-4">
      <h4 className="font-display text-sm text-forest font-semibold mb-3">{title}</h4>
      <div className="divide-y divide-rule">
        {rows.length === 0 && <p className="text-xs text-slate py-3">No data in this scope yet.</p>}
        {rows.map((r, i) => (
          <div key={i} className="flex items-center justify-between py-2 text-sm">
            <span className="flex items-center gap-2 text-ink truncate">
              <span className="text-[11px] font-mono-ledger text-slate w-4">{i + 1}</span>
              {r.label}
            </span>
            <span className="font-mono-ledger text-xs text-gold shrink-0">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
