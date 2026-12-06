"use client";

import {
  Activity,
  BookOpen,
  ClipboardList,
  GitCompareArrows,
  HeartPulse,
  Menu,
  PlusCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState } from "react";
import { ClinicalDisclaimerBanner } from "./ClinicalDisclaimerBanner";

export type AppView = "intake" | "history" | "report" | "compare" | "guide";

interface AppShellProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  consultationCount: number;
  hasActiveReport: boolean;
  children: React.ReactNode;
}

export function AppShell({
  activeView,
  onSelectView,
  consultationCount,
  hasActiveReport,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{
    id: AppView;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    disabled?: boolean;
  }> = [
    {
      id: "intake",
      label: "New Consultation",
      description: "4-step clinical intake",
      icon: PlusCircle,
    },
    {
      id: "report",
      label: "Active Report",
      description: "Triage & reasoning",
      icon: Activity,
      disabled: !hasActiveReport,
    },
    {
      id: "history",
      label: "Consultation History",
      description: "Saved & sample cases",
      icon: ClipboardList,
      badge: consultationCount,
    },
    {
      id: "compare",
      label: "Compare Progression",
      description: "Side-by-side delta",
      icon: GitCompareArrows,
    },
    {
      id: "guide",
      label: "Clinical Methodology",
      description: "Triage & safety tiers",
      icon: BookOpen,
    },
  ];

  return (
    <div className="relative flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Subtle clinical SaaS ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 right-0 h-[420px] w-[420px] rounded-full bg-sky-200/25 blur-3xl" />
        <div className="absolute top-1/3 -left-32 h-[380px] w-[380px] rounded-full bg-blue-200/20 blur-3xl" />
      </div>

      {/* Top Glass Header */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/85 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Toggle navigation drawer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-sm shadow-blue-600/20">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold tracking-tight text-[#0F172A]">
                    CliniGuide AI
                  </span>
                  <span className="hidden rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB] ring-1 ring-blue-200/80 sm:inline-block">
                    Clinical Intake v1.0
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Structured Health Assistance &amp; Triage System
                </p>
              </div>
            </div>
          </div>

          <div className="hidden xl:block">
            <ClinicalDisclaimerBanner variant="header" />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectView("intake")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">New Consultation</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </div>

        {/* Compact disclaimer strip for <xl screens */}
        <div className="border-t border-slate-100 bg-sky-50/70 px-4 py-1.5 text-[11px] text-slate-600 xl:hidden">
          <div className="mx-auto flex max-w-7xl items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0EA5E9]" />
            <span>
              <strong>Educational Guidance Only:</strong> Structured clinical information — not a licensed medical diagnosis or prescription.
            </span>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-slate-200 bg-white p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">Navigation</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.disabled}
                    onClick={() => {
                      onSelectView(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                      active
                        ? "bg-blue-50 text-[#2563EB] ring-1 ring-blue-200"
                        : item.disabled
                          ? "cursor-not-allowed opacity-45 text-slate-400"
                          : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold">{item.label}</div>
                        <div className="text-[11px] text-slate-500">{item.description}</div>
                      </div>
                    </div>
                    {item.badge !== undefined && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="clinical-glass rounded-2xl p-3 shadow-sm">
              <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Clinical Workspace
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.disabled}
                      onClick={() => onSelectView(item.id)}
                      className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all ${
                        active
                          ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-sm shadow-blue-600/20"
                          : item.disabled
                            ? "cursor-not-allowed opacity-45 text-slate-400"
                            : "text-slate-700 hover:bg-slate-100/80"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-white" : "text-slate-500 group-hover:text-[#2563EB]"
                          }`}
                        />
                        <div>
                          <div className="text-sm font-semibold leading-tight">
                            {item.label}
                          </div>
                          <div
                            className={`text-[11px] ${
                              active ? "text-blue-100" : "text-slate-500"
                            }`}
                          >
                            {item.description}
                          </div>
                        </div>
                      </div>
                      {item.badge !== undefined && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="clinical-glass rounded-2xl p-4 text-xs text-slate-600">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-[#0EA5E9]" />
                <span>Consultation Readiness</span>
              </div>
              <p className="mt-2 leading-relaxed">
                Every intake captures demographics, symptom timelines, lifestyle factors, and targeted doctor follow-ups before producing a structured triage report.
              </p>
            </div>
          </div>
        </aside>

        {/* Active View Surface */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <ClinicalDisclaimerBanner variant="footer" />

      {/* Mobile Bottom Navigation */}
      <nav className="no-print fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200/90 bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {[
            { id: "intake" as AppView, label: "Intake", icon: PlusCircle },
            {
              id: "report" as AppView,
              label: "Report",
              icon: Activity,
              disabled: !hasActiveReport,
            },
            { id: "history" as AppView, label: "History", icon: ClipboardList },
            { id: "compare" as AppView, label: "Compare", icon: GitCompareArrows },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={() => onSelectView(item.id)}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-medium transition ${
                  active
                    ? "bg-blue-50 text-[#2563EB]"
                    : item.disabled
                      ? "opacity-40 text-slate-400"
                      : "text-slate-600"
                }`}
              >
                <Icon className="mb-0.5 h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
