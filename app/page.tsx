"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ScrollText } from "lucide-react";
import { PatriotSeal } from "@/components/PatriotSeal";
import { supabase } from "@/lib/supabase";
import { formatNaira, formatNumber } from "@/lib/format";

export default function LandingPage() {
  const [stats, setStats] = useState<{ members: number; projects: number; inflow: number } | null>(null);

  useEffect(() => {
    async function load() {
      const [members, projects, txns] = await Promise.all([
        supabase.from("members").select("id", { count: "exact", head: true }),
        supabase.from("projects").select("id", { count: "exact", head: true }),
        supabase.from("transactions").select("amount,direction").eq("direction", "in"),
      ]);
      const inflow = (txns.data ?? []).reduce((sum, t) => sum + Number(t.amount), 0);
      setStats({
        members: members.count ?? 0,
        projects: projects.count ?? 0,
        inflow,
      });
    }
    load();
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-forest-dark text-cream">
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, #B8862E 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[520px] w-[520px] rounded-full bg-green/20 blur-3xl" />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-16 text-center">
        <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-gold mb-6">
          Federal Republic of Nigeria
        </p>

        <PatriotSeal size={88} className="mb-6 drop-shadow-[0_0_30px_rgba(184,134,46,0.25)]" />

        <h1 className="font-display text-[42px] sm:text-[64px] font-semibold tracking-tight leading-[1.02] text-white">
          THE PATRIOT NATION
        </h1>
        <p className="font-display italic text-lg sm:text-xl text-gold mt-2">The First Virtual Nation</p>

        <p className="max-w-md text-sm sm:text-[15px] text-cream/70 mt-5 leading-relaxed">
          A transparency-first home for Nigerian civic life — where every naira moved,
          every project run, and every voice raised is open to all, by default.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 mt-9">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full bg-green hover:bg-[#246b40] text-white px-6 py-3 text-sm font-semibold transition-colors"
          >
            Enter the Platform
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/manifesto"
            className="inline-flex items-center gap-2 rounded-full border border-cream/25 text-cream/90 hover:border-gold hover:text-gold px-6 py-3 text-sm font-semibold transition-colors"
          >
            <ScrollText size={16} />
            Read the Manifesto
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-6 sm:gap-12 mt-16 font-mono-ledger">
          <div>
            <p className="text-xl sm:text-2xl text-white">{stats ? formatNumber(stats.members) : "—"}</p>
            <p className="text-[10px] uppercase tracking-wider text-cream/50 mt-1">Members</p>
          </div>
          <div>
            <p className="text-xl sm:text-2xl text-white">{stats ? formatNumber(stats.projects) : "—"}</p>
            <p className="text-[10px] uppercase tracking-wider text-cream/50 mt-1">Active Projects</p>
          </div>
          <div>
            <p className="text-xl sm:text-2xl text-white">{stats ? formatNaira(stats.inflow) : "—"}</p>
            <p className="text-[10px] uppercase tracking-wider text-cream/50 mt-1">Public Inflow</p>
          </div>
        </div>

        <p className="text-[11px] text-cream/40 mt-16">No login required. The ledger is open to every citizen.</p>
      </div>
    </div>
  );
}
