"use client";

import {
  ArrowRight,
  GitCompareArrows,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { ConsultationRecord } from "@/types/clinical";

interface ProgressionComparisonViewProps {
  consultations: ConsultationRecord[];
  onInspectReport: (record: ConsultationRecord) => void;
}

export function ProgressionComparisonView({
  consultations,
  onInspectReport,
}: ProgressionComparisonViewProps) {
  const [baselineId, setBaselineId] = useState<string>(
    consultations[1]?.id ?? consultations[0]?.id ?? ""
  );
  const [followUpId, setFollowUpId] = useState<string>(
    consultations[0]?.id ?? ""
  );

  if (consultations.length < 2) {
    return (
      <div className="clinical-card rounded-2xl p-8 text-center">
        <GitCompareArrows className="mx-auto h-8 w-8 text-[#0EA5E9]" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">
          Need At Least Two Consultations to Compare
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Complete another consultation or restore sample consultations in History to compare symptom progression side-by-side.
        </p>
      </div>
    );
  }

  const base =
    consultations.find((c) => c.id === baselineId) ?? consultations[1];
  const current =
    consultations.find((c) => c.id === followUpId) ?? consultations[0];

  const severityDelta =
    current.intake.symptoms.severity - base.intake.symptoms.severity;

  const baseSymptoms = new Set(base.intake.symptoms.primarySymptoms);
  const currentSymptoms = new Set(current.intake.symptoms.primarySymptoms);

  const persistentSymptoms = [...currentSymptoms].filter((s) =>
    baseSymptoms.has(s)
  );
  const newSymptoms = [...currentSymptoms].filter((s) => !baseSymptoms.has(s));
  const resolvedSymptoms = [...baseSymptoms].filter(
    (s) => !currentSymptoms.has(s)
  );

  return (
    <div className="animate-step-in space-y-6">
      <div className="clinical-glass rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="h-5 w-5 text-[#2563EB]" />
          <h1 className="text-xl font-bold text-[#0F172A]">
            Consultation &amp; Symptom Progression Comparison
          </h1>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Select any two consultations to compare symptom severity changes, triage shifts, lifestyle modifiers, and diagnostic considerations.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Baseline / Earlier Consultation (A)
            </label>
            <select
              value={base.id}
              onChange={(e) => setBaselineId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-[#2563EB]"
            >
              {consultations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.patientLabel} ({new Date(c.createdAt).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Comparison / Latest Consultation (B)
            </label>
            <select
              value={current.id}
              onChange={(e) => setFollowUpId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-[#2563EB]"
            >
              {consultations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.patientLabel} ({new Date(c.createdAt).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Delta Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="clinical-card rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Severity Delta
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {base.intake.symptoms.severity}/10
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
            <span className="text-2xl font-bold text-[#2563EB]">
              {current.intake.symptoms.severity}/10
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold">
            {severityDelta < 0 ? (
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <TrendingDown className="h-4 w-4" />
                {Math.abs(severityDelta)} points lower
              </span>
            ) : severityDelta > 0 ? (
              <span className="inline-flex items-center gap-1 text-rose-600">
                <TrendingUp className="h-4 w-4" />+{severityDelta} points higher
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Minus className="h-4 w-4" />
                Unchanged intensity
              </span>
            )}
          </div>
        </div>

        <div className="clinical-card rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Triage Tier Shift
          </div>
          <div className="mt-2 space-y-1 text-xs">
            <div className="font-medium text-slate-600">
              A: <span className="font-bold text-slate-900">{base.report.triageTitle}</span>
            </div>
            <div className="font-medium text-slate-600">
              B: <span className="font-bold text-[#2563EB]">{current.report.triageTitle}</span>
            </div>
          </div>
        </div>

        <div className="clinical-card rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Symptom Trajectory
          </div>
          <div className="mt-2 space-y-1 text-xs text-slate-700">
            <div>
              <strong>Shared:</strong>{" "}
              {persistentSymptoms.length > 0
                ? persistentSymptoms.join(", ")
                : "None"}
            </div>
            <div>
              <strong>New in B:</strong>{" "}
              {newSymptoms.length > 0 ? newSymptoms.join(", ") : "None"}
            </div>
            <div>
              <strong>Not in B:</strong>{" "}
              {resolvedSymptoms.length > 0
                ? resolvedSymptoms.join(", ")
                : "None"}
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Detailed Comparison */}
      <div className="grid gap-5 lg:grid-cols-2">
        {[
          { label: "Consultation A (Baseline)", record: base },
          { label: "Consultation B (Comparison)", record: current },
        ].map(({ label, record }) => (
          <div key={label} className="clinical-card rounded-2xl p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-[#0EA5E9]">
                  {label}
                </div>
                <h3 className="mt-0.5 text-base font-bold text-slate-900">
                  {record.patientLabel}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onInspectReport(record)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition hover:bg-blue-50"
              >
                Open Full Report
              </button>
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Triage Level</dt>
                <dd className="font-semibold text-slate-900">
                  {record.report.triageTitle}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Onset &amp; Duration</dt>
                <dd className="font-medium text-slate-800">
                  {record.intake.symptoms.onsetType} ·{" "}
                  {record.intake.symptoms.durationValue}{" "}
                  {record.intake.symptoms.durationUnit} (
                  {record.intake.symptoms.pattern})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">BMI &amp; Profile</dt>
                <dd className="font-medium text-slate-800">
                  BMI {record.intake.profile.bmi} (
                  {record.intake.profile.bmiCategory})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Sleep / Stress / Hydration</dt>
                <dd className="font-medium text-slate-800">
                  {record.intake.history.sleepQuality} /{" "}
                  {record.intake.history.stressLevel} /{" "}
                  {record.intake.history.hydrationLevel.replace("_", " ")}
                </dd>
              </div>
              <div className="pt-2">
                <dt className="mb-1 text-slate-500">Top Differential Considerations</dt>
                <dd className="space-y-1">
                  {record.report.differentialPossibilities
                    .slice(0, 2)
                    .map((d) => (
                      <div
                        key={d.condition}
                        className="rounded-lg bg-slate-50 px-2.5 py-1.5 font-medium text-slate-800"
                      >
                        {d.condition}{" "}
                        <span className="text-[#2563EB]">({d.likelihood})</span>
                      </div>
                    ))}
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
