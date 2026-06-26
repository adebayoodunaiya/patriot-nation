"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, FolderKanban, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useScope } from "@/lib/scope-context";
import { supabase, type Project, type Transaction } from "@/lib/supabase";
import { StatCard } from "@/components/ui/StatCard";
import { PageHeader, ProgressBar, StatusBadge } from "@/components/ui/Primitives";
import { CATEGORY_LABELS, formatNaira, formatNairaFull, formatNumber, timeAgo } from "@/lib/format";

const CATEGORY_COLORS: Record<string, string> = {
  water: "#3a6ea5",
  education: "#1F7A4D",
  healthcare: "#a8453a",
  technology: "#6b7280",
  agriculture: "#b8862e",
  infrastructure: "#0F3D2E",
  energy: "#caa44a",
};

export default function DashboardPage() {
  const { scopedIds, loading: scopeLoading } = useScope();
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [memberCount, setMemberCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (scopeLoading) return;
    async function load() {
      setLoading(true);
      let tq = supabase.from("transactions").select("*").order("occurred_at", { ascending: false });
      let pq = supabase.from("projects").select("*").order("created_at", { ascending: false });
      let mq = supabase.from("members").select("id", { count: "exact", head: true });
      if (scopedIds) {
        tq = tq.in("region_id", scopedIds);
        pq = pq.in("region_id", scopedIds);
        mq = mq.in("region_id", scopedIds);
      }
      const [t, p, m] = await Promise.all([tq, pq, mq]);
      setTxns((t.data as Transaction[]) ?? []);
      setProjects((p.data as Project[]) ?? []);
      setMemberCount(m.count ?? 0);
      setLoading(false);
    }
    load();
  }, [scopedIds, scopeLoading]);

  const totals = useMemo(() => {
    const inflow = txns.filter((t) => t.direction === "in").reduce((s, t) => s + Number(t.amount), 0);
    const outflow = txns.filter((t) => t.direction === "out").reduce((s, t) => s + Number(t.amount), 0);
    return { inflow, outflow };
  }, [txns]);

  const monthlyFlow = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const buckets = new Map<string, { in: number; out: number }>();
    txns.forEach((t) => {
      const d = new Date(t.occurred_at);
      const key = months[d.getMonth()];
      const cur = buckets.get(key) ?? { in: 0, out: 0 };
      if (t.direction === "in") cur.in += Number(t.amount);
      else cur.out += Number(t.amount);
      buckets.set(key, cur);
    });
    const now = new Date();
    const ordered: { month: string; in: number; out: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = months[d.getMonth()];
      ordered.push({ month: key, ...(buckets.get(key) ?? { in: 0, out: 0 }) });
    }
    return ordered;
  }, [txns]);

  const budgetByCategory = useMemo(() => {
    const map = new Map<string, number>();
    projects.forEach((p) => map.set(p.category, (map.get(p.category) ?? 0) + Number(p.budget)));
    return Array.from(map.entries()).map(([category, value]) => ({
      name: CATEGORY_LABELS[category] ?? category,
      value,
      color: CATEGORY_COLORS[category] ?? "#6b7280",
    }));
  }, [projects]);

  const activeProjects = projects.filter((p) => p.status === "in_progress" || p.status === "approved").slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="The Light Dashboard"
        title="Radical transparency"
        description="Every naira tracked, every project visible, every move public record."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Inflow" value={formatNaira(totals.inflow)} icon={ArrowDownRight} accent="green" trend="this period" />
        <StatCard label="Total Outflow" value={formatNaira(totals.outflow)} icon={ArrowUpRight} accent="gold" trend="this period" />
        <StatCard label="Active Projects" value={String(projects.filter((p) => p.status !== "completed").length)} icon={FolderKanban} accent="green" />
        <StatCard label="Members in Scope" value={formatNumber(memberCount)} icon={Users} accent="green" />
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4">
        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-1">Financial Flow — Public Record</h3>
          <p className="text-xs text-slate mb-4">Six-month inflow vs. outflow, drawn live from the public ledger.</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyFlow}>
              <CartesianGrid vertical={false} stroke="#E4DFD2" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#5d685f" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#5d685f" }} axisLine={false} tickLine={false} tickFormatter={(v) => formatNaira(v)} />
              <Tooltip formatter={(v) => formatNairaFull(Number(v))} contentStyle={{ borderRadius: 8, borderColor: "#E4DFD2", fontSize: 12 }} />
              <Bar dataKey="in" name="Inflow" fill="#1F7A4D" radius={[4, 4, 0, 0]} />
              <Bar dataKey="out" name="Outflow" fill="#B8862E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-1">Budget by Category</h3>
          <p className="text-xs text-slate mb-4">Where committed project budget is allocated.</p>
          {budgetByCategory.length === 0 ? (
            <p className="text-sm text-slate py-10 text-center">No projects in this scope yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={budgetByCategory} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {budgetByCategory.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatNairaFull(Number(v))} contentStyle={{ borderRadius: 8, borderColor: "#E4DFD2", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="flex flex-wrap gap-2 mt-2">
            {budgetByCategory.map((c) => (
              <span key={c.name} className="flex items-center gap-1.5 text-[11px] text-slate">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-3">Recent Transactions</h3>
          <div className="divide-y divide-rule">
            {loading && <p className="text-sm text-slate py-4">Loading public ledger…</p>}
            {!loading && txns.length === 0 && <p className="text-sm text-slate py-4">No transactions recorded in this scope.</p>}
            {txns.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${t.direction === "in" ? "bg-green-light text-green" : "bg-gold-light text-gold"}`}>
                    {t.direction === "in" ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">{t.counterparty}</p>
                    <p className="text-[11px] text-slate">{t.purpose} · {timeAgo(t.occurred_at)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-mono-ledger text-sm ${t.direction === "in" ? "text-green" : "text-gold"}`}>
                    {t.direction === "in" ? "+" : "-"}{formatNaira(Number(t.amount))}
                  </p>
                  <StatusBadge status={t.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ledger-card p-5">
          <h3 className="font-display text-base text-forest font-semibold mb-3">Active Projects</h3>
          <div className="space-y-4">
            {activeProjects.length === 0 && <p className="text-sm text-slate">No active projects in this scope.</p>}
            {activeProjects.map((p) => (
              <div key={p.id}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-ink">{p.title}</p>
                  <span className="text-[11px] text-slate font-mono-ledger">{p.progress_pct}%</span>
                </div>
                <ProgressBar value={p.progress_pct} />
                <p className="text-[11px] text-slate mt-1">
                  Budget {formatNaira(p.budget)} · Spent {formatNaira(p.spent)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
