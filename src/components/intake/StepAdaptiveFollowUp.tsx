"use client";

import { HelpCircle, Loader2, ShieldAlert, Sparkles } from "lucide-react";
import { FollowUpAnswer, FollowUpQuestion } from "@/types/clinical";

interface StepAdaptiveFollowUpProps {
  questions: FollowUpQuestion[];
  answers: FollowUpAnswer[];
  loadingQuestions: boolean;
  onUpdateAnswer: (
    question: FollowUpQuestion,
    selectedOption: string,
    customText?: string
  ) => void;
}

export function StepAdaptiveFollowUp({
  questions,
  answers,
  loadingQuestions,
  onUpdateAnswer,
}: StepAdaptiveFollowUpProps) {
  if (loadingQuestions) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-900">
          Synthesizing Targeted Follow-Up Questions...
        </h3>
        <p className="mt-1 max-w-md text-xs text-slate-500">
          Reviewing your symptom pattern, baseline demographics, and history to select the highest-value clinical probes.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-step-in space-y-5">
      <div className="border-b border-slate-100 pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-[#0EA5E9]">
          <Sparkles className="h-3.5 w-3.5" />
          Step 4 of 4 · Adaptive Clinical Probing
        </span>
        <h2 className="mt-2 text-xl font-bold text-[#0F172A]">
          Targeted Doctor Follow-Up Questions
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Based on your reported symptoms and history, please answer these {questions.length} targeted clinical questions to refine urgency and possibilities.
        </p>
      </div>

      <div className="space-y-4">
        {questions.map((q, index) => {
          const current = answers.find((a) => a.questionId === q.id);

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-blue-200 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB]">
                    {index + 1}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {q.category}
                  </span>
                </div>
                {q.isRedFlagCheck && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                    <ShieldAlert className="h-3 w-3" />
                    Safety Screening
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 text-sm font-semibold text-[#0F172A] sm:text-base">
                {q.question}
              </h3>

              <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-500">
                <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0EA5E9]" />
                <span>{q.clinicalRationale}</span>
              </p>

              <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                {q.options.map((option) => {
                  const isSelected = current?.selectedOption === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        onUpdateAnswer(q, option, current?.customText)
                      }
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        isSelected
                          ? "border-[#2563EB] bg-blue-50/90 text-[#2563EB] ring-1 ring-blue-300"
                          : "border-slate-200 bg-slate-50/60 text-slate-700 hover:border-blue-200 hover:bg-white"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {q.allowCustom && (
                <div className="mt-3">
                  <input
                    type="text"
                    value={current?.customText ?? ""}
                    onChange={(e) =>
                      onUpdateAnswer(
                        q,
                        current?.selectedOption || "Custom response",
                        e.target.value
                      )
                    }
                    placeholder="Add specific details or custom answer (optional)..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-800 outline-none transition focus:border-[#2563EB] focus:bg-white"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
