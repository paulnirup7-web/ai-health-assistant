"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { ConsultationRecord } from "@/types/clinical";
import { AppShell, AppView } from "./AppShell";
import { ClinicalGuideView } from "./ClinicalGuideView";
import { ClinicalReportView } from "./ClinicalReportView";
import { ConsultationHistoryView } from "./ConsultationHistoryView";
import { IntakeWizard } from "./intake/IntakeWizard";
import { ProgressionComparisonView } from "./ProgressionComparisonView";

interface HealthAssistantAppProps {
  initialConsultations: ConsultationRecord[];
}

const LOCAL_STORAGE_KEY = "cliniguide_consultations_cache_v1";

export function HealthAssistantApp({
  initialConsultations,
}: HealthAssistantAppProps) {
  const [consultations, setConsultations] =
    useState<ConsultationRecord[]>(initialConsultations);
  const [activeView, setActiveView] = useState<AppView>("intake");
  const [activeReport, setActiveReport] = useState<ConsultationRecord | null>(
    initialConsultations[0] ?? null
  );

  // Sync local JSON store mirror to localStorage for seamless client inspection
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(consultations));
    } catch {
      // Ignore storage quota errors
    }
  }, [consultations]);

  const handleConsultationComplete = (created: ConsultationRecord) => {
    setConsultations((prev) => [
      created,
      ...prev.filter((c) => c.id !== created.id),
    ]);
    setActiveReport(created);
    setActiveView("report");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectConsultation = (record: ConsultationRecord) => {
    setActiveReport(record);
    setActiveView("report");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteConsultation = async (id: string) => {
    try {
      const res = await fetch(`/api/consultations/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setConsultations((prev) => {
          const next = prev.filter((c) => c.id !== id);
          if (activeReport?.id === id) {
            setActiveReport(next[0] ?? null);
          }
          return next;
        });
      }
    } catch {
      // Fallback local removal if network unavailable
    }
  };

  const handleResetSamples = async () => {
    try {
      const res = await fetch("/api/consultations?reset=true", {
        method: "DELETE",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          consultations: ConsultationRecord[];
        };
        setConsultations(data.consultations);
        setActiveReport(data.consultations[0] ?? null);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <AppShell
      activeView={activeView}
      onSelectView={setActiveView}
      consultationCount={consultations.length}
      hasActiveReport={activeReport !== null}
    >
      {activeView === "intake" && (
        <div className="space-y-6">
          {/* Quick-Access Pre-Populated Sample Cases Strip */}
          {consultations.length > 0 && (
            <div className="clinical-glass rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Sparkles className="h-4 w-4 text-[#0EA5E9]" />
                  <span>
                    Explore Pre-Populated Sample Consultations or Complete a New Intake Below
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView("history")}
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  View all {consultations.length} saved reports →
                </button>
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {consultations.slice(0, 3).map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectConsultation(sample)}
                    className="group flex items-center justify-between rounded-xl border border-slate-200/85 bg-white/90 px-3.5 py-2.5 text-left transition hover:border-blue-300 hover:shadow-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-xs font-bold text-slate-900">
                        {sample.patientLabel}
                      </div>
                      <div className="truncate text-[11px] text-[#2563EB]">
                        {sample.report.triageTitle}
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <IntakeWizard onConsultationComplete={handleConsultationComplete} />
        </div>
      )}

      {activeView === "report" && activeReport && (
        <ClinicalReportView
          consultation={activeReport}
          onBackToHistory={() => setActiveView("history")}
          onCompareWithAnother={() => setActiveView("compare")}
          onStartNew={() => setActiveView("intake")}
        />
      )}

      {activeView === "history" && (
        <ConsultationHistoryView
          consultations={consultations}
          onSelectConsultation={handleSelectConsultation}
          onDeleteConsultation={handleDeleteConsultation}
          onResetSamples={handleResetSamples}
          onStartNew={() => setActiveView("intake")}
          onCompare={() => setActiveView("compare")}
        />
      )}

      {activeView === "compare" && (
        <ProgressionComparisonView
          consultations={consultations}
          onInspectReport={handleSelectConsultation}
        />
      )}

      {activeView === "guide" && <ClinicalGuideView />}
    </AppShell>
  );
}
