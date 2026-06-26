"use client";

import { useEffect, useState } from "react";
import { Briefcase, Building2, Handshake, Plus, ShieldCheck, Star, Users } from "lucide-react";
import { useScope } from "@/lib/scope-context";
import { supabase, type Business } from "@/lib/supabase";
import { StatCard } from "@/components/ui/StatCard";
import { Button, EmptyState, PageHeader } from "@/components/ui/Primitives";
import { Modal, FormField, inputClass } from "@/components/ui/Modal";
import { formatNumber } from "@/lib/format";

const NETWORK_TABS = [
  { value: "all", label: "All" },
  { value: "directory", label: "Directory" },
  { value: "marketplace", label: "Marketplace" },
  { value: "procurement", label: "Procurement" },
  { value: "cooperatives", label: "Cooperatives" },
  { value: "startups", label: "Startups" },
];

export default function BusinessPage() {
  const { scopedIds, loading: scopeLoading } = useScope();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [tab, setTab] = useState("all");
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    network_type: "directory",
    contact_name: "",
  });

  async function load() {
    let bq = supabase.from("businesses").select("*").order("created_at", { ascending: false });
    if (scopedIds) bq = bq.in("region_id", scopedIds);
    const { data } = await bq;
    setBusinesses((data as Business[]) ?? []);
  }

  useEffect(() => {
    if (scopeLoading) return;
    load();
  }, [scopedIds, scopeLoading]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await supabase.from("businesses").insert({ ...form, verified: false });
    setSubmitting(false);
    setOpen(false);
    setForm({ name: "", description: "", category: "", network_type: "directory", contact_name: "" });
    load();
  }

  const filtered = tab === "all" ? businesses : businesses.filter((b) => b.network_type === tab);
  const verified = businesses.filter((b) => b.verified).length;
  const cooperatives = businesses.filter((b) => b.network_type === "cooperatives").length;
  const connections = businesses.reduce((s, b) => s + b.connections_made, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Economy"
        title="Business Opportunity Network"
        description="Economic empowerment through connection, mentorship and opportunity."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> List Business
          </Button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Listed Businesses" value={formatNumber(businesses.length)} icon={Briefcase} />
        <StatCard label="Verified" value={String(verified)} icon={ShieldCheck} accent="green" />
        <StatCard label="Cooperatives" value={String(cooperatives)} icon={Users} />
        <StatCard label="Connections Made" value={formatNumber(connections)} icon={Handshake} accent="gold" />
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {NETWORK_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              tab === t.value ? "bg-green text-white" : "text-slate hover:bg-rule/30"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Building2} title="No businesses listed" description="List your business to connect with the movement's economic network." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((b) => (
            <div key={b.id} className="ledger-card p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-green-light text-green flex items-center justify-center shrink-0">
                    <Building2 size={16} />
                  </div>
                  <p className="font-display text-sm font-semibold text-forest leading-snug">{b.name}</p>
                </div>
                {b.verified && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-green shrink-0">
                    <ShieldCheck size={12} /> Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-slate line-clamp-2">{b.description}</p>
              <div className="flex items-center gap-2 text-[11px] text-slate">
                <span>{b.category}</span>
                <span className="flex items-center gap-0.5 text-gold"><Star size={11} fill="currentColor" /> {Number(b.rating).toFixed(1)}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-rule">
                <span className="text-[11px] text-slate">{b.contact_name}</span>
                <button className="rounded-full bg-white border border-rule px-3 py-1 text-[11px] font-semibold text-forest hover:border-green">
                  Connect
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="List Your Business">
        <form onSubmit={submit}>
          <FormField label="Business Name">
            <input required className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </FormField>
          <FormField label="Description">
            <textarea required rows={3} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Category">
              <input required className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Technology" />
            </FormField>
            <FormField label="Network">
              <select className={inputClass} value={form.network_type} onChange={(e) => setForm({ ...form, network_type: e.target.value })}>
                {NETWORK_TABS.filter((t) => t.value !== "all").map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </FormField>
          </div>
          <FormField label="Contact Name">
            <input required className={inputClass} value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} />
          </FormField>
          <Button type="submit" disabled={submitting} className="w-full justify-center mt-1">
            {submitting ? "Listing…" : "List Business"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
