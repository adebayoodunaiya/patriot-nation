"use client";

import { useEffect, useState } from "react";
import { Mic2, Play, Radio } from "lucide-react";
import { supabase, type Broadcast } from "@/lib/supabase";
import { PageHeader } from "@/components/ui/Primitives";
import { Button } from "@/components/ui/Primitives";
import { formatNumber } from "@/lib/format";

const TABS = ["all", "live", "upcoming", "archive"] as const;

export default function PatriotHourPage() {
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");

  useEffect(() => {
    supabase
      .from("broadcasts")
      .select("*")
      .order("scheduled_at", { ascending: false })
      .then(({ data }) => setBroadcasts((data as Broadcast[]) ?? []));
  }, []);

  const live = broadcasts.find((b) => b.status === "live");
  const filtered = tab === "all" ? broadcasts : broadcasts.filter((b) => b.status === tab);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Voice of the Nation"
        title="Patriot Hour Network"
        description="National civic broadcasting — transparency in real-time."
      />

      {live && (
        <div className="ledger-card p-4 flex items-center justify-between gap-4 bg-red-light/40 border-red/20 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-full bg-red text-white text-[10px] font-bold uppercase px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" /> Live Now
            </span>
            <div>
              <p className="text-sm font-semibold text-forest">{live.title}</p>
              <p className="text-[11px] text-slate">{live.host} · {formatNumber(live.views)} watching</p>
            </div>
          </div>
          <Button>
            <Play size={14} /> Watch Live
          </Button>
        </div>
      )}

      <div className="flex items-center gap-1.5">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
              tab === t ? "bg-green text-white" : "text-slate hover:bg-rule/30"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((b) => (
          <div key={b.id} className="ledger-card overflow-hidden flex flex-col">
            <div className="relative aspect-video bg-forest-dark flex items-center justify-center">
              <Play size={28} className="text-cream/70" />
              {b.status === "live" && (
                <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-red text-white text-[10px] font-bold uppercase px-2 py-0.5">
                  Live
                </span>
              )}
              <span className="absolute bottom-2 right-2 rounded bg-black/60 text-white text-[10px] px-1.5 py-0.5 flex items-center gap-1">
                <Mic2 size={10} /> {b.category}
              </span>
            </div>
            <div className="p-3.5">
              <p className="text-sm font-medium text-ink leading-snug line-clamp-2">{b.title}</p>
              <p className="text-[11px] text-slate mt-1">{b.host} · {formatNumber(b.views)} views</p>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full ledger-card flex flex-col items-center justify-center gap-2 py-14">
            <Radio size={26} className="text-slate" />
            <p className="text-sm text-slate">No broadcasts in this category yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
