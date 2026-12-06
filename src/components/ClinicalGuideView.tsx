"use client";

import {
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { ClinicalDisclaimerBanner } from "./ClinicalDisclaimerBanner";

export function ClinicalGuideView() {
  const tiers = [
    {
      title: "Routine Self-Care & Monitoring",
      color: "border-emerald-200 bg-emerald-50/70 text-emerald-900",
      icon: CheckCircle2,
      iconColor: "text-emerald-600",
      description:
        "Mild-to-moderate symptoms without red-flag indicators, stable hydration, and reassuring follow-up responses. Focuses on structured symptom tracking and comfort measures.",
    },
    {
      title: "Schedule Doctor / Clinic Visit",
      color: "border-blue-200 bg-blue-50/70 text-slate-900",
      icon: CalendarClock,
      iconColor: "text-[#2563EB]",
      description:
        "Persistent symptoms (3–7+ days), worsening trajectories, moderate intensity (5–7/10), or underlying chronic conditions requiring outpatient physical exam or lab review.",
    },
    {
      title: "Prompt Same-Day Medical Evaluation",
      color: "border-amber-200 bg-amber-50/70 text-amber-950",
      icon: AlertTriangle,
      iconColor: "text-amber-600",
      description:
        "High fever (>39°C), severe pain (8+/10), exertional chest/epigastric symptoms with cardiovascular risk factors, or pregnancy-linked moderate symptoms requiring timely same-day clinic/urgent care.",
    },
    {
      title: "Emergency / Urgent Care Warning",
      color: "border-rose-200 bg-rose-50/70 text-rose-950",
      icon: AlertOctagon,
      iconColor: "text-rose-600",
      description:
        "Critical red-flag combinations such as radiating chest pressure, cold sweats, sudden thunderclap headache, focal neurological signs, airway swelling, or inability to maintain hydration.",
    },
  ];

  return (
    <div className="animate-step-in space-y-6">
      <div className="clinical-glass rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#2563EB]" />
          <h1 className="text-xl font-bold text-[#0F172A]">
            Clinical Reasoning Architecture &amp; Triage Guide
          </h1>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          CliniGuide AI mirrors the structured History of Present Illness (HPI) and Review of Systems workflow used during a thoughtful primary-care consultation. Every recommendation explicitly traces back to the parameters you provide.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {tiers.map((tier) => {
          const Icon = tier.icon;
          return (
            <div
              key={tier.title}
              className={`rounded-2xl border p-5 shadow-xs ${tier.color}`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`h-5 w-5 shrink-0 ${tier.iconColor}`} />
                <h2 className="text-base font-bold">{tier.title}</h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed opacity-90">
                {tier.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="clinical-card rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-[#0EA5E9]" />
          <h2 className="text-base font-bold text-slate-900">
            How Parameter Traceability Works
          </h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs text-slate-600">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="font-bold text-slate-900">1. Baseline Calibration</div>
            <p className="mt-1">
              Age, biological sex, BMI, pregnancy/lactation status, occupation, and climate set baseline risk priors before symptoms are scored.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="font-bold text-slate-900">2. Adaptive Probing</div>
            <p className="mt-1">
              Symptom clusters trigger 3–5 targeted doctor follow-up questions to screen for red flags, positional patterns, and medication triggers.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="font-bold text-slate-900">3. Local Persistence</div>
            <p className="mt-1">
              Consultations persist in a local JSON store via Next.js API routes—no external API keys required—enabling longitudinal comparison.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#2563EB]" />
        <span>
          Always prioritize in-person emergency medical evaluation whenever severe, sudden, or rapidly worsening symptoms occur.
        </span>
      </div>

      <ClinicalDisclaimerBanner variant="summary" />
    </div>
  );
}
