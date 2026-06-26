"use client";

import { useEffect, useMemo, useState } from "react";
import { Award, BookOpen, GraduationCap, Percent, Star } from "lucide-react";
import { useScope } from "@/lib/scope-context";
import { supabase, type Course } from "@/lib/supabase";
import { StatCard } from "@/components/ui/StatCard";
import { Button, EmptyState, PageHeader, ProgressBar } from "@/components/ui/Primitives";
import { formatNumber } from "@/lib/format";

const LEVEL_BADGE: Record<string, string> = {
  beginner: "bg-green-light text-green",
  intermediate: "bg-gold-light text-gold",
  advanced: "bg-red-light text-red",
};

export default function AcademyPage() {
  const { loading: scopeLoading } = useScope();
  const [courses, setCourses] = useState<Course[]>([]);
  const [tab, setTab] = useState<"courses" | "path">("courses");
  const [enrolling, setEnrolling] = useState<string | null>(null);

  useEffect(() => {
    if (scopeLoading) return;
    supabase
      .from("courses")
      .select("*")
      .order("created_at")
      .then(({ data }) => setCourses((data as Course[]) ?? []));
  }, [scopeLoading]);

  const totalEnrollees = courses.reduce((s, c) => s + c.enrolled_count, 0);
  const certifications = courses.filter((c) => c.is_certification).length * 121;
  const avgCompletion = courses.length
    ? Math.round(courses.reduce((s, c) => s + c.completion_rate, 0) / courses.length)
    : 0;

  const pathLevels = useMemo(() => {
    const order = ["beginner", "intermediate", "advanced"] as const;
    return order.map((level) => ({ level, courses: courses.filter((c) => c.level === level) }));
  }, [courses]);

  async function enroll(course: Course) {
    setEnrolling(course.id);
    await supabase.from("courses").update({ enrolled_count: course.enrolled_count + 1 }).eq("id", course.id);
    setCourses((cs) => cs.map((c) => (c.id === course.id ? { ...c, enrolled_count: c.enrolled_count + 1 } : c)));
    setEnrolling(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Capacity"
        title="Patriot Academy"
        description="Transform citizens into leaders through knowledge and service."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Available Courses" value={formatNumber(courses.length)} icon={BookOpen} />
        <StatCard label="Total Enrollees" value={formatNumber(totalEnrollees)} icon={GraduationCap} accent="green" />
        <StatCard label="Certifications Issued" value={formatNumber(certifications)} icon={Award} accent="gold" />
        <StatCard label="Avg Completion" value={`${avgCompletion}%`} icon={Percent} />
      </div>

      <div className="flex items-center gap-1.5">
        {(["courses", "path"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              tab === t ? "bg-green text-white" : "text-slate hover:bg-rule/30"
            }`}
          >
            {t === "courses" ? "Courses" : "Certification Path"}
          </button>
        ))}
      </div>

      {courses.length === 0 ? (
        <EmptyState icon={BookOpen} title="No courses yet" description="The academy curriculum is being assembled." />
      ) : tab === "courses" ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <div key={c.id} className="ledger-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${LEVEL_BADGE[c.level]}`}>
                  {c.level}
                </span>
                {c.is_certification && <Award size={14} className="text-gold" />}
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-forest leading-snug">{c.title}</p>
                <p className="text-[11px] text-slate mt-1">{c.category} · {c.required_for ? `Required for ${c.required_for}` : "Optional"}</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate font-mono-ledger">
                <span>{c.duration_minutes} min</span>
                <span>{c.lessons_count} lessons</span>
                <span>{formatNumber(c.enrolled_count)} enrolled</span>
              </div>
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate mb-1">
                  <span>Completion Rate</span>
                  <span>{c.completion_rate}%</span>
                </div>
                <ProgressBar value={c.completion_rate} />
              </div>
              <Button variant="secondary" onClick={() => enroll(c)} disabled={enrolling === c.id} className="justify-center">
                {enrolling === c.id ? "Starting…" : "Start Course"}
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {pathLevels.map(({ level, courses: lvlCourses }) => (
            <div key={level} className="ledger-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Star size={14} className="text-gold" />
                <h3 className="font-display text-base text-forest font-semibold capitalize">{level} Track</h3>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {lvlCourses.map((c, i) => (
                  <div key={c.id} className="flex items-center gap-2.5 text-sm">
                    <span className="h-5 w-5 rounded-full bg-green-light text-green text-[10px] font-mono-ledger flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    {c.title}
                  </div>
                ))}
                {lvlCourses.length === 0 && <p className="text-xs text-slate">No courses at this level yet.</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
