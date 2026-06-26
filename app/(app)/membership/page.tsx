"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, Search, Star, UserPlus, Users } from "lucide-react";
import { useScope } from "@/lib/scope-context";
import { supabase, type Member } from "@/lib/supabase";
import { StatCard } from "@/components/ui/StatCard";
import { Button, EmptyState, PageHeader } from "@/components/ui/Primitives";
import { Modal, FormField, inputClass } from "@/components/ui/Modal";
import { LEVEL_LABELS, MEMBER_TYPE_LABELS, formatNumber } from "@/lib/format";

const TYPE_BADGE: Record<string, string> = {
  individual: "bg-rule/40 text-slate",
  volunteer: "bg-green-light text-green",
  leadership: "bg-gold-light text-gold",
  corporate: "bg-[#e7eef3] text-[#3a6ea5]",
  diaspora: "bg-[#e7eef3] text-[#3a6ea5]",
};

export default function MembershipPage() {
  const { scopedIds, regions, loading: scopeLoading } = useScope();
  const [members, setMembers] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ full_name: "", member_type: "individual", region_id: "" });

  const wards = useMemo(() => regions.filter((r) => r.type === "ward"), [regions]);

  async function load() {
    let mq = supabase.from("members").select("*").order("points", { ascending: false });
    if (scopedIds) mq = mq.in("region_id", scopedIds);
    const { data } = await mq;
    setMembers((data as Member[]) ?? []);
  }

  useEffect(() => {
    if (scopeLoading) return;
    load();
  }, [scopedIds, scopeLoading]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await supabase.from("members").insert({
      full_name: form.full_name,
      member_type: form.member_type,
      region_id: form.region_id || wards[0]?.id,
      leadership_level: "citizen",
    });
    setSubmitting(false);
    setOpen(false);
    setForm({ full_name: "", member_type: "individual", region_id: "" });
    load();
  }

  const filtered = members.filter((m) => {
    const matchesQuery = m.full_name.toLowerCase().includes(query.toLowerCase());
    const matchesType = typeFilter === "all" || m.member_type === typeFilter;
    return matchesQuery && matchesType;
  });

  const totalHours = members.reduce((s, m) => s + Number(m.service_hours), 0);
  const totalPoints = members.reduce((s, m) => s + m.points, 0);
  const activeVolunteers = members.filter((m) => m.member_type === "volunteer" || m.member_type === "leadership").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Membership Ecosystem"
        description="Digital identity, service records and certification tracking."
        action={
          <Button onClick={() => setOpen(true)}>
            <UserPlus size={16} /> Join Movement
          </Button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Members in Scope" value={formatNumber(members.length)} icon={Users} />
        <StatCard label="Active Volunteers" value={String(activeVolunteers)} icon={Users} accent="green" />
        <StatCard label="Total Svc Hours" value={formatNumber(Math.round(totalHours))} icon={Clock} />
        <StatCard label="Total Pts Earned" value={formatNumber(totalPoints)} icon={Star} accent="gold" />
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search members by name…"
            className="w-full rounded-full border border-rule bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green/30"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {["all", "individual", "volunteer", "leadership", "corporate", "diaspora"].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-3 py-1 text-xs font-medium border ${
                typeFilter === t ? "bg-green text-white border-green" : "border-rule text-slate hover:bg-rule/30"
              }`}
            >
              {t === "all" ? "All Types" : MEMBER_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No members found" description="Adjust your search, or be the first to join the movement in this scope." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => {
            const initials = m.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
            return (
              <div key={m.id} className="ledger-card p-4 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="h-11 w-11 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0"
                    style={{ backgroundColor: m.avatar_color }}
                  >
                    {initials}
                  </div>
                  <div>
                    <p className="font-display text-sm font-semibold text-forest">{m.full_name}</p>
                    <p className="text-[11px] text-slate">{m.role_title ?? LEVEL_LABELS[m.leadership_level]}</p>
                  </div>
                </div>
                <span className={`self-start rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${TYPE_BADGE[m.member_type]}`}>
                  {MEMBER_TYPE_LABELS[m.member_type]}
                </span>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-rule text-center">
                  <div>
                    <p className="font-mono-ledger text-sm text-forest">{formatNumber(m.points)}</p>
                    <p className="text-[10px] text-slate">Points</p>
                  </div>
                  <div>
                    <p className="font-mono-ledger text-sm text-forest">{Math.round(m.service_hours)}</p>
                    <p className="text-[10px] text-slate">Hours</p>
                  </div>
                  <div>
                    <p className="font-mono-ledger text-sm text-forest">{m.projects_count}</p>
                    <p className="text-[10px] text-slate">Projects</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Join the Movement">
        <form onSubmit={submit}>
          <FormField label="Full Name">
            <input required className={inputClass} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </FormField>
          <FormField label="Member Type">
            <select className={inputClass} value={form.member_type} onChange={(e) => setForm({ ...form, member_type: e.target.value })}>
              {["individual", "volunteer", "corporate", "diaspora"].map((t) => (
                <option key={t} value={t}>{MEMBER_TYPE_LABELS[t]}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Ward">
            <select className={inputClass} value={form.region_id} onChange={(e) => setForm({ ...form, region_id: e.target.value })}>
              <option value="">Select ward</option>
              {wards.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </FormField>
          <Button type="submit" disabled={submitting} className="w-full justify-center mt-1">
            {submitting ? "Joining…" : "Affirm and Join"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
