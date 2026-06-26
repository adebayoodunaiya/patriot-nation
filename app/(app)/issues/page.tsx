"use client";

import { useEffect, useState } from "react";
import { AlertCircle, ArrowBigUp, CheckCircle2, Clock, Megaphone, PlusCircle } from "lucide-react";
import { useScope } from "@/lib/scope-context";
import { supabase, type Issue } from "@/lib/supabase";
import { StatCard } from "@/components/ui/StatCard";
import { Button, EmptyState, PageHeader, StatusBadge } from "@/components/ui/Primitives";
import { Modal, FormField, inputClass } from "@/components/ui/Modal";
import { CATEGORY_LABELS, timeAgo } from "@/lib/format";

const CATEGORIES = ["security", "education", "health", "transport", "infrastructure", "agriculture", "energy"];

export default function IssuesPage() {
  const { scopedIds, loading: scopeLoading } = useScope();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [category, setCategory] = useState("all");
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [form, setForm] = useState({ title: "", description: "", category: "infrastructure", reported_by: "" });

  async function load() {
    let iq = supabase.from("issues").select("*").order("created_at", { ascending: false });
    if (scopedIds) iq = iq.in("region_id", scopedIds);
    const { data } = await iq;
    setIssues((data as Issue[]) ?? []);
  }

  useEffect(() => {
    if (scopeLoading) return;
    load();
  }, [scopedIds, scopeLoading]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await supabase.from("issues").insert({
      title: form.title,
      description: form.description,
      category: form.category,
      reported_by: form.reported_by || "Anonymous Resident",
      status: "reported",
    });
    setSubmitting(false);
    setOpen(false);
    setForm({ title: "", description: "", category: "infrastructure", reported_by: "" });
    load();
  }

  async function vote(issue: Issue) {
    if (votedIds.includes(issue.id)) return;
    const fingerprint = `fp_${crypto.randomUUID()}`;
    const { error } = await supabase.from("issue_votes").insert({ issue_id: issue.id, voter_fingerprint: fingerprint });
    if (!error) {
      setVotedIds((v) => [...v, issue.id]);
      setIssues((is) => is.map((i) => (i.id === issue.id ? { ...i, votes: i.votes + 1 } : i)));
    }
  }

  const filtered = category === "all" ? issues : issues.filter((i) => i.category === category);
  const counts = {
    reported: issues.filter((i) => i.status === "reported").length,
    acknowledged: issues.filter((i) => i.status === "acknowledged").length,
    in_progress: issues.filter((i) => i.status === "in_progress").length,
    resolved: issues.filter((i) => i.status === "resolved").length,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Voice"
        title="Community Issues"
        description="Report and track ward-level challenges across all 16 mandate areas."
        action={
          <Button onClick={() => setOpen(true)}>
            <PlusCircle size={16} /> Report Issue
          </Button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Reported" value={String(counts.reported)} icon={AlertCircle} accent="gold" />
        <StatCard label="Acknowledged" value={String(counts.acknowledged)} icon={Megaphone} />
        <StatCard label="In Progress" value={String(counts.in_progress)} icon={Clock} accent="gold" />
        <StatCard label="Resolved" value={String(counts.resolved)} icon={CheckCircle2} accent="green" />
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          onClick={() => setCategory("all")}
          className={`rounded-full px-3 py-1 text-xs font-medium border ${category === "all" ? "bg-green text-white border-green" : "border-rule text-slate hover:bg-rule/30"}`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-3 py-1 text-xs font-medium border ${category === c ? "bg-green text-white border-green" : "border-rule text-slate hover:bg-rule/30"}`}
          >
            {CATEGORY_LABELS[c] ?? c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Megaphone} title="No issues reported" description="This ward has nothing outstanding — or be the first to flag something." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((issue) => (
            <div key={issue.id} className="ledger-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-green">
                  {CATEGORY_LABELS[issue.category] ?? issue.category}
                </span>
                <StatusBadge status={issue.status} />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-forest">{issue.title}</p>
                <p className="text-xs text-slate mt-1 line-clamp-2">{issue.description}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-rule">
                <span className="text-[11px] text-slate">{issue.reported_by} · {timeAgo(issue.created_at)}</span>
                <button
                  onClick={() => vote(issue)}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    votedIds.includes(issue.id) ? "bg-green-light text-green" : "bg-rule/30 text-slate hover:bg-green-light hover:text-green"
                  }`}
                >
                  <ArrowBigUp size={13} /> {issue.votes}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Report a Community Issue">
        <form onSubmit={submit}>
          <FormField label="Issue Title">
            <input required className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </FormField>
          <FormField label="Description">
            <textarea required rows={3} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>
          <FormField label="Category">
            <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c] ?? c}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Your Name (optional)">
            <input className={inputClass} value={form.reported_by} onChange={(e) => setForm({ ...form, reported_by: e.target.value })} placeholder="Anonymous Resident" />
          </FormField>
          <Button type="submit" disabled={submitting} className="w-full justify-center mt-1">
            {submitting ? "Submitting…" : "Submit Report"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
