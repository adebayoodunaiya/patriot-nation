"use client";

import { useEffect, useState } from "react";
import {
  Banknote,
  Building2,
  Globe2,
  Megaphone,
  ShieldCheck,
  Users2,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { PageHeader } from "@/components/ui/Primitives";
import { formatNumber } from "@/lib/format";

const CREED = [
  "In the existence of an Almighty, loving Creator.",
  "That we have a duty to create paradise on earth, starting with Nigeria.",
  "That we must let everything we do be governed by the principles of openness, transparency and accountability.",
  "That as long as we do unto others as we would have them do unto us, we can and will create paradise on earth.",
  "That the only way to achieve this goal is by applying the spirit of sacrifice.",
  "That to expect reward in return for service rendered betrays what makes us who we are.",
  "That good governance starts when individuals take responsibility for, and ownership of, their environment.",
  "That our goals are best achieved by harnessing the power of unique individuals in a collective — the good of one is the good of all.",
  "That I must do everything in my power to ensure Nigeria becomes the greatest country on earth — a place where peace and justice reign.",
];

const PROGRAMMES = [
  { icon: Megaphone, title: "Political Activity", body: "Patriots learn the principles of the Trust and convert others by showcasing the Patriot way of doing things." },
  { icon: Building2, title: "Managerial Training", body: "Develop real managerial skill through live project execution and the practice of responsible team leadership." },
  { icon: Users2, title: "Community Activity", body: "Take ownership of your environment by identifying, prioritising, and executing solutions to local problems." },
  { icon: Globe2, title: "International Cooperation", body: "Build global partnerships that bring international standards, best practice, and resources for national development." },
  { icon: Banknote, title: "Business Opportunities", body: "Create economic empowerment through connection, mentorship, and access to capital across the network." },
];

const MANDATE_AREAS = [
  "Security of Lives & Property",
  "Education & Employment",
  "Healthcare & Sanitation",
  "Transport & Infrastructure",
  "Energy Generation & Security",
  "Population & Social Security",
  "Agriculture & Food Security",
  "Information & Communication Technology",
  "Internal Revenue Generation",
  "Industrial & Economic Development",
];

export default function ManifestoPage() {
  const [affirmed, setAffirmed] = useState(false);
  const [memberCount, setMemberCount] = useState<number | null>(null);

  useEffect(() => {
    supabase
      .from("members")
      .select("id", { count: "exact", head: true })
      .then(({ count }) => setMemberCount(count ?? 0));
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Our Creed, Vision & Constitutional Purpose"
        title="The Patriot Nation Manifesto"
      />

      <blockquote className="ledger-card ledger-accent-left p-4 text-sm italic text-slate">
        &ldquo;The best way to outshine and surpass a corrupt system shrouded in darkness is not through
        direct confrontation, but by creating and showcasing an alternative, superior system based
        on light. When you do this the people&rsquo;s eyes will open, and they will, more often than not,
        choose the light.&rdquo;
      </blockquote>

      <div className="ledger-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck size={18} className="text-green" />
          <h2 className="font-display text-lg text-forest font-semibold">The Patriot&apos;s Creed</h2>
        </div>
        <ol className="space-y-2.5">
          {CREED.map((line, i) => (
            <li key={i} className="flex gap-3 text-sm text-ink">
              <span className="font-mono-ledger text-xs text-gold pt-0.5 shrink-0">{String(i + 1).padStart(2, "0")}</span>
              {line}
            </li>
          ))}
        </ol>
        <label className="flex items-center gap-2.5 mt-5 pt-4 border-t border-rule cursor-pointer">
          <input
            type="checkbox"
            checked={affirmed}
            onChange={(e) => setAffirmed(e.target.checked)}
            className="h-4 w-4 rounded border-rule text-green focus:ring-green/40"
          />
          <span className="text-sm text-ink">I solemnly affirm this creed as a Patriot of the Nation.</span>
        </label>
        {affirmed && (
          <p className="text-xs text-green mt-2 font-medium">
            Affirmed — you stand with {memberCount !== null ? formatNumber(memberCount) : "the"} patriots already on the ledger.
          </p>
        )}
      </div>

      <div className="ledger-card p-5">
        <h2 className="font-display text-lg text-forest font-semibold mb-2">Our Purpose</h2>
        <p className="text-sm text-slate leading-relaxed">
          The purpose of The Patriot Nation is to transform Nigeria economically, socially,
          culturally, and scientifically into the greatest country on earth — a land of
          opportunity for all, where peace and justice reign. We achieve this by encouraging
          individuals to take <strong className="text-ink">responsibility for and ownership of their environment</strong>,
          carrying out collective action on a platform built on the principles of openness,
          transparency, and accountability — creating positive change from the grassroots up.
        </p>
      </div>

      <div>
        <h2 className="font-display text-lg text-forest font-semibold mb-3">5 Programmes of Activity</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {PROGRAMMES.map((p) => (
            <div key={p.title} className="ledger-card p-4 flex gap-3">
              <div className="h-9 w-9 rounded-lg bg-green-light text-green flex items-center justify-center shrink-0">
                <p.icon size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold text-forest">{p.title}</p>
                <p className="text-xs text-slate mt-1 leading-relaxed">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ledger-card p-5">
        <h2 className="font-display text-lg text-forest font-semibold mb-1">10 Ward Development Mandate Areas</h2>
        <p className="text-xs text-slate mb-4">The Constitutional Development Council&apos;s mandate for rapid, accountable, sustainable development at the ward level.</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {MANDATE_AREAS.map((m, i) => (
            <div key={m} className="flex items-center gap-2.5 text-sm text-ink py-1">
              <span className="font-mono-ledger text-[11px] text-gold w-5">{String(i + 1).padStart(2, "0")}</span>
              {m}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
