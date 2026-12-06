"use client";

import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileSearch,
  GitCompareArrows,
  HelpCircle,
  Layers,
  ListChecks,
  Printer,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import { useState } from "react";
import { ConsultationRecord, TriageLevel } from "@/types/clinical";
import { ClinicalDisclaimerBanner } from "./ClinicalDisclaimerBanner";

interface ClinicalReportViewProps {
  consultation: ConsultationRecord;
  onBackToHistory: () => void;
  onCompareWithAnother: () => void;
  onStartNew: () => void;
}

function getTriageTheme(level: TriageLevel) {
  switch (level) {
    case "emergency":
      return {
        container:
          "border-rose-300 bg-gradient-to-br from-rose-50 via-red-50/70 to-white",
        badge: "bg-rose-600 text-white",
        iconBg: "bg-rose-100 text-rose-700",
        titleText: "text-rose-950",
        Icon: AlertOctagon,
      };
    case "same-day":
      return {
        container:
          "border-amber-300 bg-gradient-to-br from-amber-50 via-orange-50/60 to-white",
        badge: "bg-amber-600 text-white",
        iconBg: "bg-amber-100 text-amber-800",
        titleText: "text-amber-950",
        Icon: AlertTriangle,
      };
    case "clinic":
      return {
        container:
          "border-sky-300 bg-gradient-to-br from-sky-50 via-blue-50/60 to-white",
        badge: "bg-[#2563EB] text-white",
        iconBg: "bg-blue-100 text-[#2563EB]",
        titleText: "text-slate-900",
        Icon: CalendarClock,
      };
    default:
      return {
        container:
          "border-emerald-300 bg-gradient-to-br from-emerald-50 via-teal-50/50 to-white",
        badge: "bg-emerald-600 text-white",
        iconBg: "bg-emerald-100 text-emerald-700",
        titleText: "text-emerald-950",
        Icon: CheckCircle2,
      };
  }
}

export function ClinicalReportView({
  consultation,
  onBackToHistory,
  onCompareWithAnother,
  onStartNew,
}: ClinicalReportViewProps) {
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const { report, intake } = consultation;
  const theme = getTriageTheme(report.triageLevel);
  const TriageIcon = theme.Icon;

  const formattedDate = new Date(consultation.createdAt).toLocaleString(
    undefined,
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );

  const handleCopyQuestions = async () => {
    const text = report.actionableNextSteps.questionsForDoctor
      .map((q, i) => `${i + 1}. ${q}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuestions(true);
      setTimeout(() => setCopiedQuestions(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted environment
    }
  };

  return (
    <div className="animate-step-in space-y-6">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Consultations
          </button>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs font-medium text-slate-500">
            Recorded {formattedDate}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCompareWithAnother}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <GitCompareArrows className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Compare Progression
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5 text-slate-600" />
            Print Report
          </button>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            Start New Consultation
          </button>
        </div>
      </div>

      {/* 1. Urgency & Triage Banner */}
      <section
        className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${theme.container}`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${theme.iconBg}`}
            >
              <TriageIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${theme.badge}`}
                >
                  Triage Guidance
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  {consultation.patientLabel}
                </span>
              </div>
              <h1
                className={`mt-1.5 text-xl font-bold tracking-tight sm:text-2xl ${theme.titleText}`}
              >
                {report.triageTitle}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {report.triageSummary}
              </p>
            </div>
          </div>
        </div>

        {/* Explicit Red-Flag Warning Box */}
        <div className="mt-4 rounded-xl border border-rose-200/80 bg-white/85 p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-700">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>Immediate Emergency Warning Signs — Seek Urgent Care Right Away If Present:</span>
          </div>
          <ul className="mt-2 space-y-1 text-xs text-slate-700">
            {report.redFlagWarnings.map((warning) => (
              <li key={warning} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. Clinical Summary & Differential Possibilities */}
      <section className="clinical-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Stethoscope className="h-5 w-5 text-[#2563EB]" />
          <h2 className="text-lg font-bold text-[#0F172A]">
            Clinical Summary &amp; Differential Possibilities
          </h2>
        </div>

        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
          <div className="text-xs font-bold uppercase tracking-wide text-[#2563EB]">
            Physician-Style Consultation Synthesis
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
            {report.clinicalSummary}
          </p>
        </div>

        <div className="mt-5 grid gap-4">
          {report.differentialPossibilities.map((diff) => {
            const likelihoodBadge =
              diff.likelihood === "High"
                ? "bg-blue-100 text-[#2563EB] border-blue-200"
                : diff.likelihood === "Moderate"
                  ? "bg-sky-50 text-sky-700 border-sky-200"
                  : "bg-slate-100 text-slate-600 border-slate-200";

            return (
              <div
                key={diff.condition}
                className="clinical-card-hover rounded-2xl border border-slate-200/85 bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#0F172A]">
                    {diff.condition}
                  </h3>
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-bold ${likelihoodBadge}`}
                  >
                    {diff.likelihood} Likelihood
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{diff.summary}</p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-emerald-50/60 p-3">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                      Why It Fits Your Parameters
                    </div>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                      {diff.supportingFactors.map((factor) => (
                        <li key={factor} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{factor}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                      Caveats &amp; Less-Likely Signals
                    </div>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                      {diff.lessLikelyFactors.map((caveat) => (
                        <li key={caveat} className="flex items-start gap-1.5">
                          <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{caveat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Key Factors Considered (Parameter Traceability) */}
      <section className="clinical-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Layers className="h-5 w-5 text-[#0EA5E9]" />
          <h2 className="text-lg font-bold text-[#0F172A]">
            Key Factors Considered (Parameter Traceability)
          </h2>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Transparent traceability showing how your baseline metrics, timeline, lifestyle, and follow-up responses shaped this guidance.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {report.keyFactorsConsidered.map((factor) => (
            <div
              key={factor.domain}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
            >
              <div className="text-xs font-bold uppercase tracking-wide text-[#2563EB]">
                {factor.domain}
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-800">
                {factor.parameterSummary}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {factor.clinicalImpact}
              </p>
            </div>
          ))}
        </div>

        {/* Captured Follow-up Q&A Audit */}
        {intake.followUpAnswers.length > 0 && (
          <div className="mt-5 rounded-xl border border-slate-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
              <Activity className="h-3.5 w-3.5 text-[#0EA5E9]" />
              <span>Recorded Doctor Follow-Up Responses</span>
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {intake.followUpAnswers.map((ans) => (
                <div key={ans.questionId} className="py-2.5 text-xs">
                  <div className="font-medium text-slate-800">{ans.question}</div>
                  <div className="mt-1 text-[#2563EB] font-semibold">
                    Answer: {ans.selectedOption}
                    {ans.customText ? ` — "${ans.customText}"` : ""}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4. Actionable Next Steps, Questions for Doctor & Self-Care */}
      <section className="clinical-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <ListChecks className="h-5 w-5 text-[#2563EB]" />
          <h2 className="text-lg font-bold text-[#0F172A]">
            Actionable Next Steps, Self-Care &amp; Doctor Preparation
          </h2>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {/* Monitoring Checklist */}
          <div className="rounded-2xl border border-slate-200/85 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ClipboardCheck className="h-4 w-4 text-[#2563EB]" />
              <span>Practical Monitoring Checklist</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-700">
              {report.actionableNextSteps.monitoringChecklist.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0EA5E9]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Safe General Comfort Measures */}
          <div className="rounded-2xl border border-slate-200/85 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Safe General Comfort &amp; Supportive Care</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-700">
              {report.actionableNextSteps.safeSelfCare.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Clinician Tests & Evaluations */}
          <div className="rounded-2xl border border-slate-200/85 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FileSearch className="h-4 w-4 text-[#0EA5E9]" />
              <span>Evaluations a Clinician May Consider</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-700">
              {report.actionableNextSteps.clinicianWorkupConsidered.map(
                (item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0EA5E9]" />
                    <span>{item}</span>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Questions for Your Doctor */}
          <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <HelpCircle className="h-4 w-4 text-[#2563EB]" />
                <span>Smart Questions for Your Doctor</span>
              </div>
              <button
                type="button"
                onClick={handleCopyQuestions}
                className="no-print inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2563EB] transition hover:bg-blue-50"
              >
                {copiedQuestions ? (
                  <>
                    <Check className="h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs text-slate-700">
              {report.actionableNextSteps.questionsForDoctor.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Assessment Summary Disclaimer */}
      <ClinicalDisclaimerBanner variant="summary" />
    </div>
  );
}
