"use client";

import { useMemo, useState } from "react";
import { ChevronDown, MapPin, X } from "lucide-react";
import { useScope } from "@/lib/scope-context";
import type { Region } from "@/lib/supabase";

const LEVELS: { type: Region["type"]; label: string; dot: string }[] = [
  { type: "national", label: "National", dot: "#0F3D2E" },
  { type: "state", label: "State", dot: "#1F7A4D" },
  { type: "lga", label: "LGA", dot: "#B8862E" },
  { type: "ward", label: "Ward", dot: "#3a6ea5" },
];

export function ScopeBar() {
  const { regions, selectedRegion, setSelectedId, breadcrumb } = useScope();
  const [openLevel, setOpenLevel] = useState<Region["type"] | null>(null);

  const optionsFor = useMemo(() => {
    return (type: Region["type"]) => {
      if (type === "national") return [];
      if (type === "state") return regions.filter((r) => r.type === "state");
      if (type === "lga") {
        const stateId = breadcrumb.find((r) => r.type === "state")?.id;
        return regions.filter((r) => r.type === "lga" && (!stateId || r.parent_id === stateId));
      }
      const lgaId = breadcrumb.find((r) => r.type === "lga")?.id;
      return regions.filter((r) => r.type === "ward" && (!lgaId || r.parent_id === lgaId));
    };
  }, [regions, breadcrumb]);

  return (
    <div className="border-b border-rule bg-white/60">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5">
          {LEVELS.map((level) => {
            const isActiveLevel = selectedRegion
              ? selectedRegion.type === level.type
              : level.type === "national";
            const opts = optionsFor(level.type);
            return (
              <div key={level.type} className="relative">
                <button
                  onClick={() => {
                    if (level.type === "national") {
                      setSelectedId(null);
                      setOpenLevel(null);
                      return;
                    }
                    setOpenLevel(openLevel === level.type ? null : level.type);
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                    isActiveLevel
                      ? "border-green bg-green-light text-forest"
                      : "border-transparent text-slate hover:bg-rule/40"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: level.dot }} />
                  {level.label}
                  {level.type !== "national" && <ChevronDown size={12} />}
                </button>
                {openLevel === level.type && opts.length > 0 && (
                  <div className="absolute z-30 mt-1 w-56 max-h-64 overflow-auto ledger-card shadow-lg py-1">
                    {opts.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setSelectedId(opt.id);
                          setOpenLevel(null);
                        }}
                        className="w-full text-left px-3 py-1.5 text-sm hover:bg-green-light text-ink"
                      >
                        {opt.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          onClick={() => setSelectedId(null)}
          className="flex items-center gap-1.5 rounded-full bg-forest text-white px-3 py-1 text-xs font-semibold"
        >
          <MapPin size={12} />
          {breadcrumb.length ? breadcrumb.map((r) => r.name).join(" / ") : "All Nigeria"}
          {selectedRegion ? <X size={12} /> : null}
        </button>
      </div>
    </div>
  );
}
