"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase, type Region } from "./supabase";

type ScopeContextValue = {
  regions: Region[];
  loading: boolean;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  selectedRegion: Region | null;
  /** ids of the selected region plus every descendant (or null = no filter / All Nigeria) */
  scopedIds: string[] | null;
  breadcrumb: Region[];
};

const ScopeContext = createContext<ScopeContextValue | null>(null);

export function ScopeProvider({ children }: { children: React.ReactNode }) {
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedIdState] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("regions")
      .select("id,name,type,parent_id")
      .then(({ data }) => {
        setRegions((data as Region[]) ?? []);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.localStorage.getItem("pn_scope") : null;
    if (stored) setSelectedIdState(stored);
  }, []);

  const setSelectedId = useCallback((id: string | null) => {
    setSelectedIdState(id);
    if (typeof window !== "undefined") {
      if (id) window.localStorage.setItem("pn_scope", id);
      else window.localStorage.removeItem("pn_scope");
    }
  }, []);

  const selectedRegion = useMemo(
    () => regions.find((r) => r.id === selectedId) ?? null,
    [regions, selectedId]
  );

  const scopedIds = useMemo(() => {
    if (!selectedId) return null;
    const byParent = new Map<string, Region[]>();
    regions.forEach((r) => {
      if (!r.parent_id) return;
      byParent.set(r.parent_id, [...(byParent.get(r.parent_id) ?? []), r]);
    });
    const ids: string[] = [];
    const stack = [selectedId];
    while (stack.length) {
      const id = stack.pop()!;
      ids.push(id);
      (byParent.get(id) ?? []).forEach((child) => stack.push(child.id));
    }
    return ids;
  }, [regions, selectedId]);

  const breadcrumb = useMemo(() => {
    if (!selectedRegion) return [];
    const chain: Region[] = [selectedRegion];
    let cur = selectedRegion;
    while (cur.parent_id) {
      const parent = regions.find((r) => r.id === cur.parent_id);
      if (!parent) break;
      chain.unshift(parent);
      cur = parent;
    }
    return chain;
  }, [regions, selectedRegion]);

  return (
    <ScopeContext.Provider
      value={{ regions, loading, selectedId, setSelectedId, selectedRegion, scopedIds, breadcrumb }}
    >
      {children}
    </ScopeContext.Provider>
  );
}

export function useScope() {
  const ctx = useContext(ScopeContext);
  if (!ctx) throw new Error("useScope must be used within ScopeProvider");
  return ctx;
}
