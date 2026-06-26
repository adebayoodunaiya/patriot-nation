"use client";

import { useEffect, useMemo, useState } from "react";
import { Banknote, Plus, Sprout, Users, Wallet } from "lucide-react";
import { useScope } from "@/lib/scope-context";
import { supabase, type Project } from "@/lib/supabase";
import { StatCard } from "@/components/ui/StatCard";
import { Button, EmptyState, PageHeader, ProgressBar, StatusBadge } from "@/components/ui/Primitives";
import { Modal, FormField, inputClass } from "@/components/ui/Modal";
import { CATEGORY_LABELS, formatNaira, formatNumber } from "@/lib/format";

const CATEGORIES = Object.keys(CATEGORY_LABELS).filter((c) =>
  ["water", "education", "healthcare", "technology", "agriculture", "infrastructure", "energy"].includes(c)
);

export default function ProjectsPage() {
  const { scopedIds, regions, loading: scopeLoading } = useScope();
  const [projects, setProjects] = useState<Project[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "infrastructure",
    region_id: "",
    budget: "",
    beneficiaries: "",
  });

  const wards = useMemo(() => regions.filter((r) => r.type === "ward"), [regions]);

  async function load() {
    let pq = supabase.from("projects").select("*").order("created_at", { ascending: false });
    if (scopedIds) pq = pq.in("region_id", scopedIds);
    const { data } = await pq;
    setProjects((data as Project[]) ?? []);
  }

  useEffect(() => {
    if (scopeLoading) return;
    load();
  }, [scopedIds, scopeLoading]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await supabase.from("projects").insert({
      title: form.title,
      description: form.description,
      category: form.category,
      region_id: form.region_id || wards[0]?.id,
      budget: Number(form.budget) || 0,
      beneficiaries: Number(form.beneficiaries) || 0,
      status: "proposed",
      progress_pct: 0,
    });
    setSubmitting(false);
    setOpen(false);
    setForm({ title: "", description: "", category: "infrastructure", region_id: "", budget: "", beneficiaries: "" });
    load();
  }

  const filtered = statusFilter === "all" ? projects : projects.filter((p) => p.status === statusFilter);
  const budget = projects.reduce((s, p) => s + Number(p.budget), 0);
  const spent = projects.reduce((s, p) => s + Number(p.spent), 0);
  const beneficiaries = projects.reduce((s, p) => s + p.beneficiaries, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Patriot Trust"
        title="Community Projects"
        description="Track every project, every naira, every outcome."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> Propose Project
          </Button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Projects in Scope" value={formatNumber(projects.length)} icon={Sprout} />
        <StatCard label="Total Budget" value={formatNaira(budget)} icon={Wallet} accent="gold" />
        <StatCard label="Total Spent" value={formatNaira(spent)} icon={Banknote} accent="gold" />
        <StatCard label="Beneficiaries" value={formatNumber(beneficiaries)} icon={Users} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {["all", "proposed", "approved", "in_progress", "completed"].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3 py-1 text-xs font-medium border ${
              statusFilter === s ? "bg-green text-white border-green" : "border-rule text-slate hover:bg-rule/30"
            }`}
          >
            {s === "all" ? "All" : s.replace("_", " ")}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Sprout} title="No projects yet" description="Be the first to propose a community project in this scope." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const region = regions.find((r) => r.id === p.region_id);
            return (
              <div key={p.id} className="ledger-card p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-green">
                    {CATEGORY_LABELS[p.category] ?? p.category}
                  </span>
                  <StatusBadge status={p.status} />
                </div>
                <div>
                  <p className="font-display text-base font-semibold text-forest leading-snug">{p.title}</p>
                  <p className="text-xs text-slate mt-1 line-clamp-2">{p.description}</p>
                </div>
                <ProgressBar value={p.progress_pct} />
                <div className="flex items-center justify-between text-[11px] text-slate font-mono-ledger">
                  <span>Budget {formatNaira(p.budget)}</span>
                  <span>Spent {formatNaira(p.spent)}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate pt-1 border-t border-rule">
                  <span>{region?.name ?? "Unscoped"}</span>
                  <span>{p.volunteers_count} volunteers · {formatNumber(p.beneficiaries)} beneficiaries</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Propose a Project">
        <form onSubmit={submit}>
          <FormField label="Project Title">
            <input required className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </FormField>
          <FormField label="Description">
            <textarea required rows={3} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Category">
              <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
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
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Budget (₦)">
              <input type="number" min={0} className={inputClass} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
            </FormField>
            <FormField label="Beneficiaries">
              <input type="number" min={0} className={inputClass} value={form.beneficiaries} onChange={(e) => setForm({ ...form, beneficiaries: e.target.value })} />
            </FormField>
          </div>
          <Button type="submit" disabled={submitting} className="w-full justify-center mt-1">
            {submitting ? "Submitting…" : "Submit Proposal"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
