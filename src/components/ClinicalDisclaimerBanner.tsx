"use client";

import { Info, ShieldAlert } from "lucide-react";

interface ClinicalDisclaimerBannerProps {
  variant?: "header" | "footer" | "summary";
}

export function ClinicalDisclaimerBanner({
  variant = "summary",
}: ClinicalDisclaimerBannerProps) {
  if (variant === "header") {
    return (
      <div className="flex items-center gap-2 rounded-full border border-sky-200/80 bg-sky-50/80 px-3 py-1.5 text-xs text-slate-700 backdrop-blur-sm">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#0EA5E9]" />
        <span className="leading-snug">
          <strong className="font-semibold text-slate-900">Educational Health Guidance:</strong>{" "}
          Structured clinical reasoning for informational use — not a licensed medical diagnosis or prescription.
        </span>
      </div>
    );
  }

  if (variant === "footer") {
    return (
      <footer className="no-print mt-10 border-t border-slate-200/80 bg-white/70 px-4 py-4 text-xs text-slate-500 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 sm:items-center">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] sm:mt-0" />
            <p>
              <strong>Clinical Informational Disclaimer:</strong> CliniGuide AI provides structured health information and educational guidance, not a licensed medical diagnosis or prescription.
            </p>
          </div>
          <span className="shrink-0 text-slate-400">
            Local Persistent JSON Store · Zero External Keys Required
          </span>
        </div>
      </footer>
    );
  }

  return (
    <div className="rounded-xl border border-blue-200/80 bg-gradient-to-r from-blue-50/80 via-sky-50/70 to-white p-4 text-xs leading-relaxed text-slate-700">
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
        <div>
          <p className="font-semibold text-slate-900">
            Informational Clinical Guidance — Not a Licensed Diagnosis or Prescription
          </p>
          <p className="mt-1 text-slate-600">
            This doctor-style consultation summary synthesizes the parameters you provided for educational and care-preparation purposes. It does not replace an in-person clinical examination, diagnostic testing, or licensed medical advice. If any red-flag warning sign develops, seek immediate emergency medical care.
          </p>
        </div>
      </div>
    </div>
  );
}
