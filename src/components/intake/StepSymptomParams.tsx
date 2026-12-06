"use client";

import { Clock, Flame, SlidersHorizontal, Stethoscope } from "lucide-react";
import {
  AGGRAVATING_FACTOR_OPTIONS,
  DurationUnit,
  OnsetType,
  PRIMARY_SYMPTOM_OPTIONS,
  RELIEVING_FACTOR_OPTIONS,
  SYMPTOM_QUALITY_OPTIONS,
  SymptomParameters,
  SymptomPattern,
} from "@/types/clinical";

interface StepSymptomParamsProps {
  symptoms: SymptomParameters;
  onChange: (updated: SymptomParameters) => void;
}

function toggleArrayItem(arr: string[], item: string): string[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

export function StepSymptomParams({
  symptoms,
  onChange,
}: StepSymptomParamsProps) {
  const severityLabel =
    symptoms.severity <= 3
      ? "Mild"
      : symptoms.severity <= 6
        ? "Moderate"
        : symptoms.severity <= 8
          ? "Severe"
          : "Very Severe";

  const severityBadgeColor =
    symptoms.severity <= 3
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : symptoms.severity <= 6
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-rose-50 text-rose-700 border-rose-200";

  return (
    <div className="animate-step-in space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB]">
          <Stethoscope className="h-3.5 w-3.5" />
          Step 2 of 4 · Symptom Characterization
        </span>
        <h2 className="mt-2 text-xl font-bold text-[#0F172A]">
          Chief Complaint &amp; Symptom Parameters
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Select all active symptoms, describe how they started, and note what makes them better or worse.
        </p>
      </div>

      {/* Quick Symptom Chips */}
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Primary Symptoms (Select one or more) <span className="text-rose-500">*</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {PRIMARY_SYMPTOM_OPTIONS.map((symptom) => {
            const selected = symptoms.primarySymptoms.includes(symptom);
            return (
              <button
                key={symptom}
                type="button"
                onClick={() =>
                  onChange({
                    ...symptoms,
                    primarySymptoms: toggleArrayItem(
                      symptoms.primarySymptoms,
                      symptom
                    ),
                  })
                }
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selected
                    ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm shadow-blue-600/20"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/50"
                }`}
              >
                {symptom}
              </button>
            );
          })}
        </div>
      </div>

      {/* Free-text Chief Complaint */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Chief Complaint in Your Own Words
        </label>
        <textarea
          rows={3}
          value={symptoms.chiefComplaint}
          onChange={(e) =>
            onChange({ ...symptoms, chiefComplaint: e.target.value })
          }
          placeholder="Describe what you are feeling, exact location, and how it started (e.g., 'Burning tightness in my upper stomach and chest after heavy meals and brisk walking')..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Onset, Duration & Pattern */}
      <div className="rounded-2xl border border-slate-200/85 bg-slate-50/70 p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Clock className="h-4 w-4 text-[#2563EB]" />
          <span>Onset &amp; Timeline</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Onset Style
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { value: "sudden", label: "Sudden" },
                  { value: "gradual", label: "Gradual" },
                ] as Array<{ value: OnsetType; label: string }>
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ ...symptoms, onsetType: opt.value })}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    symptoms.onsetType === opt.value
                      ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Exact Duration
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                max={365}
                value={symptoms.durationValue || ""}
                onChange={(e) =>
                  onChange({
                    ...symptoms,
                    durationValue: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-20 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-[#2563EB]"
              />
              <select
                value={symptoms.durationUnit}
                onChange={(e) =>
                  onChange({
                    ...symptoms,
                    durationUnit: e.target.value as DurationUnit,
                  })
                }
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#2563EB]"
              >
                <option value="hours">Hours</option>
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Symptom Pattern
            </label>
            <select
              value={symptoms.pattern}
              onChange={(e) =>
                onChange({
                  ...symptoms,
                  pattern: e.target.value as SymptomPattern,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#2563EB]"
            >
              <option value="constant">Constant (steady)</option>
              <option value="intermittent">Intermittent (comes &amp; goes)</option>
              <option value="worsening">Progressively Worsening</option>
              <option value="nocturnal">Worse at Night / Nocturnal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Severity 1-10 Scale & Symptom Quality */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/85 bg-white p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <Flame className="h-3.5 w-3.5 text-[#0EA5E9]" />
              Severity Scale (1–10)
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${severityBadgeColor}`}
            >
              {symptoms.severity}/10 · {severityLabel}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={symptoms.severity}
            onChange={(e) =>
              onChange({ ...symptoms, severity: Number(e.target.value) })
            }
            className="mt-2 h-2 w-full cursor-pointer accent-[#2563EB]"
          />
          <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
            <span>1 · Minimal</span>
            <span>5 · Moderate</span>
            <span>10 · Worst Possible</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/85 bg-white p-4">
          <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Symptom Quality / Character
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SYMPTOM_QUALITY_OPTIONS.map((quality) => {
              const selected = symptoms.symptomQuality.includes(quality);
              return (
                <button
                  key={quality}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...symptoms,
                      symptomQuality: toggleArrayItem(
                        symptoms.symptomQuality,
                        quality
                      ),
                    })
                  }
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    selected
                      ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                      : "border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {quality}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Aggravating & Relieving Factors */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/85 bg-white p-4">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Aggravating Factors (What worsens it?)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {AGGRAVATING_FACTOR_OPTIONS.map((factor) => {
              const selected = symptoms.aggravatingFactors.includes(factor);
              return (
                <button
                  key={factor}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...symptoms,
                      aggravatingFactors: toggleArrayItem(
                        symptoms.aggravatingFactors,
                        factor
                      ),
                    })
                  }
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    selected
                      ? "border-rose-300 bg-rose-50 text-rose-700"
                      : "border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {factor}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={symptoms.aggravatingNotes}
            onChange={(e) =>
              onChange({ ...symptoms, aggravatingNotes: e.target.value })
            }
            placeholder="Other triggers (optional)..."
            className="mt-2.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2563EB]"
          />
        </div>

        <div className="rounded-2xl border border-slate-200/85 bg-white p-4">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Relieving Factors (What helps?)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {RELIEVING_FACTOR_OPTIONS.map((factor) => {
              const selected = symptoms.relievingFactors.includes(factor);
              return (
                <button
                  key={factor}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...symptoms,
                      relievingFactors: toggleArrayItem(
                        symptoms.relievingFactors,
                        factor
                      ),
                    })
                  }
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    selected
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {factor}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={symptoms.relievingNotes}
            onChange={(e) =>
              onChange({ ...symptoms, relievingNotes: e.target.value })
            }
            placeholder="Other relief measures (optional)..."
            className="mt-2.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>
    </div>
  );
}
