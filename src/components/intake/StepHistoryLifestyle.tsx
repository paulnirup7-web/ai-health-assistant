"use client";

import { Coffee, FileHeart, Pill, Plane, ShieldAlert } from "lucide-react";
import {
  CHRONIC_CONDITION_OPTIONS,
  HydrationLevel,
  MedicalHistoryLifestyle,
  SleepQuality,
  StressLevel,
  SubstanceUse,
} from "@/types/clinical";

interface StepHistoryLifestyleProps {
  history: MedicalHistoryLifestyle;
  onChange: (updated: MedicalHistoryLifestyle) => void;
}

export function StepHistoryLifestyle({
  history,
  onChange,
}: StepHistoryLifestyleProps) {
  const toggleCondition = (condition: string) => {
    const exists = history.chronicConditions.includes(condition);
    onChange({
      ...history,
      chronicConditions: exists
        ? history.chronicConditions.filter((c) => c !== condition)
        : [...history.chronicConditions, condition],
    });
  };

  return (
    <div className="animate-step-in space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB]">
          <FileHeart className="h-3.5 w-3.5" />
          Step 3 of 4 · Background &amp; Lifestyle
        </span>
        <h2 className="mt-2 text-xl font-bold text-[#0F172A]">
          Medical History, Lifestyle &amp; Risk Factors
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Chronic conditions, medications, allergies, and daily physiologic habits directly shape diagnostic possibilities and safe guidance.
        </p>
      </div>

      {/* Chronic Conditions */}
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Known Chronic Conditions (Select all that apply)
        </label>
        <div className="flex flex-wrap gap-2">
          {CHRONIC_CONDITION_OPTIONS.map((condition) => {
            const selected = history.chronicConditions.includes(condition);
            return (
              <button
                key={condition}
                type="button"
                onClick={() => toggleCondition(condition)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {condition}
              </button>
            );
          })}
        </div>
        <input
          type="text"
          value={history.otherConditions}
          onChange={(e) =>
            onChange({ ...history, otherConditions: e.target.value })
          }
          placeholder="Other conditions or surgical history (optional)..."
          className="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#2563EB]"
        />
      </div>

      {/* Medications & Supplements */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <Pill className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Current Medications
          </label>
          <textarea
            rows={2}
            value={history.currentMedications}
            onChange={(e) =>
              onChange({ ...history, currentMedications: e.target.value })
            }
            placeholder="e.g. Lisinopril 10 mg daily, Ibuprofen 400 mg past 3 days..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2563EB]"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <Pill className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Vitamins &amp; Supplements
          </label>
          <textarea
            rows={2}
            value={history.supplements}
            onChange={(e) =>
              onChange({ ...history, supplements: e.target.value })
            }
            placeholder="e.g. Vitamin D3, Magnesium, herbal teas..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {/* Allergies */}
      <div className="rounded-2xl border border-slate-200/85 bg-slate-50/70 p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-700">
          <ShieldAlert className="h-4 w-4 text-amber-600" />
          <span>Known Allergies (Drug / Food / Environmental)</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Drug Allergies
            </label>
            <input
              type="text"
              value={history.allergies.drug}
              onChange={(e) =>
                onChange({
                  ...history,
                  allergies: { ...history.allergies, drug: e.target.value },
                })
              }
              placeholder="e.g. Penicillin, Sulfa, None"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Food Allergies
            </label>
            <input
              type="text"
              value={history.allergies.food}
              onChange={(e) =>
                onChange({
                  ...history,
                  allergies: { ...history.allergies, food: e.target.value },
                })
              }
              placeholder="e.g. Peanuts, Shellfish, None"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Environmental
            </label>
            <input
              type="text"
              value={history.allergies.environmental}
              onChange={(e) =>
                onChange({
                  ...history,
                  allergies: {
                    ...history.allergies,
                    environmental: e.target.value,
                  },
                })
              }
              placeholder="e.g. Dust mites, Pollen, None"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>
      </div>

      {/* Recent Travel / Exposure */}
      <div>
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <Plane className="h-3.5 w-3.5 text-[#0EA5E9]" />
          Recent Travel, Sick Contacts, or New Exposures
        </label>
        <input
          type="text"
          value={history.recentTravelOrExposure}
          onChange={(e) =>
            onChange({ ...history, recentTravelOrExposure: e.target.value })
          }
          placeholder="e.g. Flight last week, sick household member, new skincare product, restaurant meal..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2563EB]"
        />
      </div>

      {/* Lifestyle Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Sleep Quality
          </label>
          <select
            value={history.sleepQuality}
            onChange={(e) =>
              onChange({
                ...history,
                sleepQuality: e.target.value as SleepQuality,
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2563EB]"
          >
            <option value="good">Good (7–9 hrs restful)</option>
            <option value="fair">Fair (slightly fragmented)</option>
            <option value="poor">Poor (&lt;6 hrs or unrefreshing)</option>
            <option value="disrupted">Disrupted (waking from symptoms)</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Stress Level
          </label>
          <select
            value={history.stressLevel}
            onChange={(e) =>
              onChange({
                ...history,
                stressLevel: e.target.value as StressLevel,
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2563EB]"
          >
            <option value="low">Low</option>
            <option value="moderate">Moderate</option>
            <option value="high">High</option>
            <option value="severe">Severe / Overwhelming</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Hydration Status
          </label>
          <select
            value={history.hydrationLevel}
            onChange={(e) =>
              onChange({
                ...history,
                hydrationLevel: e.target.value as HydrationLevel,
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2563EB]"
          >
            <option value="well_hydrated">Well Hydrated</option>
            <option value="moderate">Moderate Fluids</option>
            <option value="low">Low Fluid Intake</option>
            <option value="dehydrated">Signs of Dehydration / Dry Mouth</option>
          </select>
        </div>
      </div>

      {/* Substance Use */}
      <div className="rounded-2xl border border-slate-200/85 bg-white p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-700">
          <Coffee className="h-4 w-4 text-[#0EA5E9]" />
          <span>Tobacco, Alcohol &amp; Caffeine Use</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Tobacco / Nicotine
            </label>
            <select
              value={history.substanceUse.tobacco}
              onChange={(e) =>
                onChange({
                  ...history,
                  substanceUse: {
                    ...history.substanceUse,
                    tobacco: e.target.value as SubstanceUse["tobacco"],
                  },
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-[#2563EB]"
            >
              <option value="never">Never smoked</option>
              <option value="former">Former smoker</option>
              <option value="current">Current tobacco/vape</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Alcohol Intake
            </label>
            <select
              value={history.substanceUse.alcohol}
              onChange={(e) =>
                onChange({
                  ...history,
                  substanceUse: {
                    ...history.substanceUse,
                    alcohol: e.target.value as SubstanceUse["alcohol"],
                  },
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-[#2563EB]"
            >
              <option value="none">None</option>
              <option value="occasional">Occasional</option>
              <option value="moderate">Moderate</option>
              <option value="heavy">Heavy / Daily</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Daily Caffeine
            </label>
            <select
              value={history.substanceUse.caffeine}
              onChange={(e) =>
                onChange({
                  ...history,
                  substanceUse: {
                    ...history.substanceUse,
                    caffeine: e.target.value as SubstanceUse["caffeine"],
                  },
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-[#2563EB]"
            >
              <option value="none">None</option>
              <option value="low">Low (1 cup/day)</option>
              <option value="moderate">Moderate (2–3 cups/day)</option>
              <option value="high">High (4+ cups / energy drinks)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
