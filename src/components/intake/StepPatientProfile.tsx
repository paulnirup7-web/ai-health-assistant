"use client";

import { Activity, MapPin, Scale, UserCheck } from "lucide-react";
import { calculateBmi } from "@/lib/clinicalEngine";
import {
  ActivityLevel,
  BiologicalSex,
  PatientProfile,
  PregnancyLactationStatus,
  RegionClimate,
} from "@/types/clinical";

interface StepPatientProfileProps {
  profile: PatientProfile;
  onChange: (updated: PatientProfile) => void;
}

export function StepPatientProfile({
  profile,
  onChange,
}: StepPatientProfileProps) {
  const handleHeightWeightChange = (heightCm: number, weightKg: number) => {
    const { bmi, bmiCategory } = calculateBmi(heightCm, weightKg);
    onChange({
      ...profile,
      heightCm,
      weightKg,
      bmi,
      bmiCategory,
    });
  };

  const showPregnancyField =
    profile.biologicalSex === "female" || profile.biologicalSex === "intersex";

  const bmiBadgeTone =
    profile.bmiCategory === "Normal weight"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : profile.bmiCategory === "Overweight"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : profile.bmiCategory === "Obesity"
          ? "bg-rose-50 text-rose-700 border-rose-200"
          : "bg-sky-50 text-sky-700 border-sky-200";

  return (
    <div className="animate-step-in space-y-6">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB]">
            <UserCheck className="h-3.5 w-3.5" />
            Step 1 of 4 · Patient Baseline
          </span>
          <h2 className="mt-2 text-xl font-bold text-[#0F172A]">
            Patient Profile &amp; Baseline Context
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Baseline demographics, body metrics, and environmental context calibrate clinical risk thresholds.
          </p>
        </div>
      </div>

      {/* Demographics Grid */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Age (Years) <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min={1}
            max={115}
            value={profile.age || ""}
            onChange={(e) =>
              onChange({
                ...profile,
                age: Math.max(1, Math.min(115, Number(e.target.value) || 0)),
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            placeholder="e.g. 34"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Biological Sex <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { value: "female", label: "Female" },
                { value: "male", label: "Male" },
                { value: "intersex", label: "Intersex" },
              ] as Array<{ value: BiologicalSex; label: string }>
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  onChange({
                    ...profile,
                    biologicalSex: opt.value,
                    pregnancyLactationStatus:
                      opt.value === "male"
                        ? "not_applicable"
                        : profile.pregnancyLactationStatus === "not_applicable"
                          ? "not_pregnant"
                          : profile.pregnancyLactationStatus,
                  })
                }
                className={`rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition ${
                  profile.biologicalSex === opt.value
                    ? "border-[#2563EB] bg-blue-50 text-[#2563EB] shadow-xs"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Gender Identity
          </label>
          <select
            value={profile.genderIdentity}
            onChange={(e) =>
              onChange({ ...profile, genderIdentity: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          >
            <option value="Woman">Woman</option>
            <option value="Man">Man</option>
            <option value="Non-binary">Non-binary</option>
            <option value="Prefer not to say">Prefer not to say</option>
            <option value="Self-described">Self-described</option>
          </select>
        </div>
      </div>

      {/* Height, Weight & Auto-Calculated BMI */}
      <div className="rounded-2xl border border-slate-200/85 bg-slate-50/70 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Scale className="h-4 w-4 text-[#2563EB]" />
            <span>Body Measurements &amp; Auto-Calculated BMI</span>
          </div>
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${bmiBadgeTone}`}
          >
            <span>BMI: {profile.bmi.toFixed(1)} kg/m²</span>
            <span>·</span>
            <span>{profile.bmiCategory}</span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Height (cm)
            </label>
            <input
              type="number"
              min={80}
              max={240}
              value={profile.heightCm || ""}
              onChange={(e) =>
                handleHeightWeightChange(
                  Number(e.target.value) || 0,
                  profile.weightKg
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
              placeholder="e.g. 170"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Weight (kg)
            </label>
            <input
              type="number"
              min={15}
              max={300}
              value={profile.weightKg || ""}
              onChange={(e) =>
                handleHeightWeightChange(
                  profile.heightCm,
                  Number(e.target.value) || 0
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
              placeholder="e.g. 68"
            />
          </div>
        </div>
      </div>

      {/* Conditional Pregnancy / Lactation */}
      {showPregnancyField && (
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Pregnancy / Lactation Status
          </label>
          <div className="grid gap-2 sm:grid-cols-4">
            {(
              [
                { value: "not_pregnant", label: "Not Pregnant" },
                { value: "pregnant", label: "Currently Pregnant" },
                { value: "lactating", label: "Lactating / Breastfeeding" },
                { value: "unsure", label: "Unsure / Possible" },
              ] as Array<{ value: PregnancyLactationStatus; label: string }>
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  onChange({ ...profile, pregnancyLactationStatus: opt.value })
                }
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  profile.pregnancyLactationStatus === opt.value
                    ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Occupation/Activity & Region/Climate */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <Activity className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Occupation &amp; Activity Level
          </label>
          <select
            value={profile.occupationActivityLevel}
            onChange={(e) =>
              onChange({
                ...profile,
                occupationActivityLevel: e.target.value as ActivityLevel,
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          >
            <option value="sedentary">Sedentary / Desk-Based</option>
            <option value="light">Light Activity (Walking / Standing)</option>
            <option value="moderate">Moderate Physical Activity</option>
            <option value="vigorous">Vigorous Physical Labor / Athlete</option>
            <option value="shift_work">Irregular / Night Shift Work</option>
          </select>
          <input
            type="text"
            value={profile.occupationRole}
            onChange={(e) =>
              onChange({ ...profile, occupationRole: e.target.value })
            }
            placeholder="Occupation / daily role (optional, e.g. Nurse, Engineer)"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#2563EB]"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <MapPin className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Region &amp; Climate Context
          </label>
          <select
            value={profile.regionClimate}
            onChange={(e) =>
              onChange({
                ...profile,
                regionClimate: e.target.value as RegionClimate,
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          >
            <option value="temperate">Temperate / Seasonal</option>
            <option value="tropical_humid">Tropical / High Humidity</option>
            <option value="arid_dry">Arid / Dry Heat</option>
            <option value="cold_alpine">Cold / High Altitude</option>
            <option value="urban_high_aqi">Urban / High Pollution or Dust</option>
          </select>
          <p className="mt-2 text-[11px] text-slate-500">
            Helps contextualize respiratory triggers, heat/hydration needs, and seasonal illness patterns.
          </p>
        </div>
      </div>
    </div>
  );
}
