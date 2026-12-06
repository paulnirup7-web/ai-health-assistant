"use client";

import {
  Calendar,
  ChevronRight,
  ClipboardList,
  GitCompareArrows,
  PlusCircle,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { ConsultationRecord, TriageLevel } from "@/types/clinical";

interface ConsultationHistoryViewProps {
  consultations: ConsultationRecord[];
  onSelectConsultation: (record: ConsultationRecord) => void;
  onDeleteConsultation: (id: string) => void;
  onResetSamples: () => void;
  onStartNew: () => void;
  onCompare: () => void;
}

function getTriagePill(level: TriageLevel) {
  switch (level) {
    case "emergency":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "same-day":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "clinic":
      return "bg-blue-50 text-[#2563EB] border-blue-200";
    default:
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
}

export function ConsultationHistoryView({
  consultations,
  onSelectConsultation,
  onDeleteConsultation,
  onResetSamples,
  onStartNew,
  onCompare,
}: ConsultationHistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [triageFilter, setTriageFilter] = useState<TriageLevel | "all">("all");

  const filtered = useMemo(() => {
    return consultations.filter((c) => {
      if (triageFilter !== "all" && c.report.triageLevel !== triageFilter) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.patientLabel.toLowerCase().includes(q) ||
        c.intake.symptoms.chiefComplaint.toLowerCase().includes(q) ||
        c.intake.symptoms.primarySymptoms.some((s) =>
          s.toLowerCase().includes(q)
        ) ||
        c.report.triageTitle.toLowerCase().includes(q)
      );
    });
  }, [consultations, searchQuery, triageFilter]);

  return (
    <div className="animate-step-in space-y-5">
      <div className="clinical-glass flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#2563EB]" />
            <h1 className="text-xl font-bold text-[#0F172A]">
              Consultation History &amp; Saved Reports
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Revisit past clinical intakes, inspect doctor-style triage reports, or compare symptom progression over time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCompare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <GitCompareArrows className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Compare Cases
          </button>
          <button
            type="button"
            onClick={onResetSamples}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Samples
          </button>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            New Intake
          </button>
        </div>
      </div>

      {/* Search & Triage Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by symptom, patient profile, or triage level..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "routine", label: "Routine" },
              { id: "clinic", label: "Clinic Visit" },
              { id: "same-day", label: "Same-Day" },
              { id: "emergency", label: "Emergency" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTriageFilter(tab.id)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                triageFilter === tab.id
                  ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards List */}
      {filtered.length === 0 ? (
        <div className="clinical-card rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No matching consultations found.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing filters, restoring the sample consultations, or starting a new intake.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((item) => {
            const dateStr = new Date(item.createdAt).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            });
            const topDiff = item.report.differentialPossibilities[0];

            return (
              <div
                key={item.id}
                className="clinical-card clinical-card-hover rounded-2xl p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getTriagePill(
                          item.report.triageLevel
                        )}`}
                      >
                        {item.report.triageTitle}
                      </span>
                      {item.isSeed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0EA5E9] ring-1 ring-sky-200/80">
                          <Sparkles className="h-3 w-3" />
                          Sample Case
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {dateStr}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-[#0F172A]">
                      {item.patientLabel}
                    </h2>

                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {item.intake.symptoms.chiefComplaint ||
                        item.report.clinicalSummary}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                        Severity: {item.intake.symptoms.severity}/10
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                        BMI: {item.intake.profile.bmi}
                      </span>
                      {topDiff && (
                        <span className="rounded-lg bg-blue-50 px-2 py-0.5 font-medium text-[#2563EB]">
                          Lead Consideration: {topDiff.condition}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                    <button
                      type="button"
                      onClick={() => onSelectConsultation(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
                    >
                      <span>View Report</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteConsultation(item.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete consultation"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
