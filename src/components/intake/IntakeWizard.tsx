"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import {
  ClinicalIntakeData,
  ConsultationRecord,
  FollowUpAnswer,
  FollowUpQuestion,
  MedicalHistoryLifestyle,
  PatientProfile,
  SymptomParameters,
} from "@/types/clinical";
import { StepAdaptiveFollowUp } from "./StepAdaptiveFollowUp";
import { StepHistoryLifestyle } from "./StepHistoryLifestyle";
import { StepPatientProfile } from "./StepPatientProfile";
import { StepSymptomParams } from "./StepSymptomParams";

interface IntakeWizardProps {
  onConsultationComplete: (record: ConsultationRecord) => void;
}

const DEFAULT_PROFILE: PatientProfile = {
  age: 34,
  biologicalSex: "female",
  genderIdentity: "Woman",
  heightCm: 166,
  weightKg: 64,
  bmi: 23.2,
  bmiCategory: "Normal weight",
  pregnancyLactationStatus: "not_pregnant",
  occupationActivityLevel: "moderate",
  occupationRole: "",
  regionClimate: "temperate",
};

const DEFAULT_SYMPTOMS: SymptomParameters = {
  primarySymptoms: [],
  chiefComplaint: "",
  onsetType: "gradual",
  durationValue: 2,
  durationUnit: "days",
  pattern: "intermittent",
  severity: 5,
  symptomQuality: [],
  aggravatingFactors: [],
  aggravatingNotes: "",
  relievingFactors: [],
  relievingNotes: "",
};

const DEFAULT_HISTORY: MedicalHistoryLifestyle = {
  chronicConditions: [],
  otherConditions: "",
  currentMedications: "",
  supplements: "",
  allergies: {
    drug: "",
    food: "",
    environmental: "",
  },
  recentTravelOrExposure: "",
  sleepQuality: "fair",
  stressLevel: "moderate",
  hydrationLevel: "moderate",
  substanceUse: {
    tobacco: "never",
    alcohol: "occasional",
    caffeine: "moderate",
  },
};

const STEP_TITLES = [
  { num: 1, title: "Patient Profile", subtitle: "Baseline & BMI" },
  { num: 2, title: "Symptoms", subtitle: "Timeline & Quality" },
  { num: 3, title: "History & Lifestyle", subtitle: "Meds & Habits" },
  { num: 4, title: "Doctor Follow-Up", subtitle: "Targeted Q&A" },
];

export function IntakeWizard({ onConsultationComplete }: IntakeWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [profile, setProfile] = useState<PatientProfile>(DEFAULT_PROFILE);
  const [symptoms, setSymptoms] = useState<SymptomParameters>(DEFAULT_SYMPTOMS);
  const [history, setHistory] = useState<MedicalHistoryLifestyle>(DEFAULT_HISTORY);
  const [followUpQuestions, setFollowUpQuestions] = useState<FollowUpQuestion[]>([]);
  const [followUpAnswers, setFollowUpAnswers] = useState<FollowUpAnswer[]>([]);

  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const validateCurrentStep = (): string | null => {
    if (step === 1) {
      if (!profile.age || profile.age < 1 || profile.age > 115) {
        return "Please enter a valid age between 1 and 115.";
      }
      if (!profile.heightCm || profile.heightCm < 80 || !profile.weightKg || profile.weightKg < 15) {
        return "Please provide valid height (cm) and weight (kg) to calculate BMI.";
      }
    }
    if (step === 2) {
      if (
        symptoms.primarySymptoms.length === 0 &&
        symptoms.chiefComplaint.trim().length < 3
      ) {
        return "Please select at least one primary symptom chip or describe your chief complaint.";
      }
    }
    if (step === 4) {
      const unanswered = followUpQuestions.filter(
        (q) => !followUpAnswers.some((a) => a.questionId === q.id && a.selectedOption)
      );
      if (unanswered.length > 0) {
        return `Please answer all ${followUpQuestions.length} follow-up questions before generating your assessment.`;
      }
    }
    return null;
  };

  const handleNext = async () => {
    setErrorMsg(null);
    const validationError = validateCurrentStep();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    if (step === 3) {
      // Transitioning to Step 4 -> fetch adaptive follow-up questions from API
      setStep(4);
      setLoadingQuestions(true);
      try {
        const res = await fetch("/api/follow-up", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile, symptoms, history }),
        });
        if (!res.ok) {
          throw new Error("Unable to generate adaptive follow-up questions.");
        }
        const data = (await res.json()) as { questions: FollowUpQuestion[] };
        setFollowUpQuestions(data.questions);
        // Preserve any previous answers matching the same question IDs
        setFollowUpAnswers((prev) =>
          prev.filter((a) => data.questions.some((q) => q.id === a.questionId))
        );
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to load follow-up questions."
        );
      } finally {
        setLoadingQuestions(false);
      }
      return;
    }

    setStep((prev) => Math.min(4, prev + 1));
  };

  const handleUpdateAnswer = (
    question: FollowUpQuestion,
    selectedOption: string,
    customText?: string
  ) => {
    setFollowUpAnswers((prev) => {
      const filtered = prev.filter((a) => a.questionId !== question.id);
      return [
        ...filtered,
        {
          questionId: question.id,
          question: question.question,
          selectedOption,
          customText,
          isRedFlagCheck: question.isRedFlagCheck,
        },
      ];
    });
  };

  const handleSubmitAssessment = async () => {
    setErrorMsg(null);
    const validationError = validateCurrentStep();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const payload: ClinicalIntakeData = {
        profile,
        symptoms,
        history,
        followUpQuestions,
        followUpAnswers,
      };

      const res = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to generate clinical assessment.");
      }

      const data = (await res.json()) as { consultation: ConsultationRecord };
      onConsultationComplete(data.consultation);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Assessment submission failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setProfile(DEFAULT_PROFILE);
    setSymptoms(DEFAULT_SYMPTOMS);
    setHistory(DEFAULT_HISTORY);
    setFollowUpQuestions([]);
    setFollowUpAnswers([]);
    setErrorMsg(null);
    setStep(1);
  };

  return (
    <div className="space-y-5">
      {/* Multi-Step Clinical Progress Bar */}
      <div className="clinical-glass rounded-2xl p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
              Multi-Parameter Clinical Intake
            </h1>
            <p className="text-xs text-slate-500">
              Thorough physician-style intake for structured health guidance
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Intake
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEP_TITLES.map((item) => {
            const isActive = step === item.num;
            const isCompleted = step > item.num;
            return (
              <button
                key={item.num}
                type="button"
                disabled={item.num > step && !(item.num === 4 && followUpQuestions.length > 0)}
                onClick={() => {
                  if (item.num < step) setStep(item.num);
                }}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                  isActive
                    ? "border-[#2563EB] bg-blue-50/90 text-[#2563EB] shadow-xs"
                    : isCompleted
                      ? "border-emerald-200 bg-emerald-50/60 text-emerald-800 hover:bg-emerald-50"
                      : "border-slate-200/80 bg-white/70 text-slate-400"
                }`}
              >
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isActive
                      ? "bg-[#2563EB] text-white"
                      : isCompleted
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : item.num}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">{item.title}</div>
                  <div className="truncate text-[10px] opacity-80">{item.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Card Container */}
      <div className="clinical-card rounded-2xl p-5 sm:p-7">
        {step === 1 && (
          <StepPatientProfile profile={profile} onChange={setProfile} />
        )}
        {step === 2 && (
          <StepSymptomParams symptoms={symptoms} onChange={setSymptoms} />
        )}
        {step === 3 && (
          <StepHistoryLifestyle history={history} onChange={setHistory} />
        )}
        {step === 4 && (
          <StepAdaptiveFollowUp
            questions={followUpQuestions}
            answers={followUpAnswers}
            loadingQuestions={loadingQuestions}
            onUpdateAnswer={handleUpdateAnswer}
          />
        )}

        {errorMsg && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Wizard Footer Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={step === 1 || submitting}
            onClick={() => {
              setErrorMsg(null);
              setStep((prev) => Math.max(1, prev - 1));
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:brightness-105"
            >
              <span>
                {step === 3 ? "Generate Adaptive Follow-Up" : "Continue"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || loadingQuestions}
              onClick={handleSubmitAssessment}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generating Doctor-Style Report...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Clinical Assessment</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
