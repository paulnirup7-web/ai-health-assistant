# CliniGuide AI — AI-Based Health Assistance System

A full-stack, out-of-the-box **AI-Based Health Assistance System** built with Next.js (App Router), TypeScript, Tailwind CSS, and Lucide icons. It guides users through a structured, multi-parameter physician-style clinical intake, generates targeted adaptive follow-up questions, produces a transparent triage and differential assessment report, and persists consultation history in a local JSON store via Next.js API routes—with **zero external API keys required**.

---

## Clinical Informational Disclaimer

> **Educational & Informational Use Only:** CliniGuide AI provides structured health information and educational guidance—**not** a licensed medical diagnosis, treatment plan, or prescription. It does not replace evaluation by a qualified healthcare professional. If you experience severe, sudden, or life-threatening symptoms (such as crushing chest pain, trouble breathing, sudden neurological deficits, or uncontrolled bleeding), seek emergency medical care immediately.

---

## Key Features

### 1. Clean Clinical SaaS Design System
- **Visual Aesthetic:** Calm `#F8FAFC` slate canvas, elevated `#FFFFFF` cards, subtle glassmorphism (`backdrop-blur-md` with crisp `1px` borders), `#2563EB` electric blue primary actions, `#0EA5E9` sky accents, and `#0F172A` slate typography.
- **Responsive Navigation:** Desktop sticky sidebar workspace navigation + mobile drawer & bottom bar navigation.

### 2. Multi-Parameter Clinical Intake & Adaptive Follow-Up Engine
- **Step 1 — Patient Profile & Baseline Context:**
  - Age, biological sex, gender identity, height & weight (with live auto-calculated BMI & category badge), conditional pregnancy/lactation status, occupation/activity level, and region/climate context.
- **Step 2 — Chief Complaint & Symptom Parameters:**
  - Quick-select primary symptom chips (*Fever*, *Headache*, *Chest Discomfort*, *Shortness of Breath*, *Abdominal Pain*, *Cough / Sore Throat*, *Dizziness*, *Fatigue*, *Skin Rash*, *Joint Pain*) + free-text chief complaint.
  - Onset type (sudden vs. gradual), exact duration (hours/days/weeks), symptom pattern (constant, intermittent, worsening, nocturnal), interactive 1–10 severity scale, symptom quality/character chips, and aggravating/relieving factors.
- **Step 3 — Medical History, Lifestyle & Risk Factors:**
  - Known chronic conditions, current medications & supplements, drug/food/environmental allergies, recent travel/sick exposures, sleep quality, stress level, hydration status, and tobacco/alcohol/caffeine use.
- **Step 4 — Adaptive Doctor Follow-Up Questions (`POST /api/follow-up`):**
  - Dynamically generates **3 to 5 targeted clinical follow-up questions** tailored to the active symptom cluster, risk profile, and red-flag screening needs, with quick-select options and custom input.

### 3. Doctor-Style Health Assessment Report (`POST /api/assess`)
1. **Urgency & Triage Banner:** `Routine Self-Care & Monitoring`, `Schedule Doctor / Clinic Visit`, `Prompt Same-Day Medical Evaluation`, or `Emergency / Urgent Care Warning`, paired with explicit red-flag warning signs.
2. **Clinical Summary & Differential Possibilities:** Physician-style HPI synthesis + ranked possibilities (*High*, *Moderate*, *Low* likelihood) with supporting factors and caveats.
3. **Key Factors Considered (Parameter Traceability):** Explicit breakdown showing how demographics, timeline, medications/allergies, lifestyle, and follow-up answers shaped the guidance.
4. **Actionable Next Steps, Self-Care & Doctor Questions:** Monitoring checklist, safe general comfort guidance, typical clinician workup tests, and copyable questions for a real physician visit.

### 4. Consultation History, Seed Cases & Progression Comparison
- **Pre-Populated Sample Data:** Automatically seeds 3 realistic consultations on first boot (viral upper respiratory/throat symptoms, screen/sleep-triggered headache/migraine, and exertional/post-meal epigastric/chest discomfort).
- **Side-by-Side Comparison:** Compare any two consultations to inspect severity deltas, triage shifts, and symptom changes over time.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + custom glassmorphic clinical utilities
- **Icons:** `lucide-react`
- **Persistence:** Local JSON store (`/data/consultations.json`) accessed through Next.js Route Handlers + client `localStorage` cache sync

---

## Folder Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── assess/route.ts             # Generates & persists clinical triage report
│   │   ├── consultations/
│   │   │   ├── route.ts                # GET all, POST record, DELETE ?reset=true
│   │   │   └── [id]/route.ts           # GET or DELETE single consultation
│   │   └── follow-up/route.ts          # Generates 3–5 adaptive follow-up questions
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                        # Server entry loading persisted/seeded store
├── components/
│   ├── intake/
│   │   ├── IntakeWizard.tsx
│   │   ├── StepPatientProfile.tsx
│   │   ├── StepSymptomParams.tsx
│   │   ├── StepHistoryLifestyle.tsx
│   │   └── StepAdaptiveFollowUp.tsx
│   ├── AppShell.tsx
│   ├── ClinicalDisclaimerBanner.tsx
│   ├── ClinicalGuideView.tsx
│   ├── ClinicalReportView.tsx
│   ├── ConsultationHistoryView.tsx
│   ├── HealthAssistantApp.tsx
│   └── ProgressionComparisonView.tsx
├── data/
│   └── seedConsultations.ts            # 3 pre-populated realistic clinical cases
├── lib/
│   ├── clinicalEngine.ts               # Follow-up generator & doctor reasoning engine
│   └── storage.ts                      # Local JSON store with auto-seeding
└── types/
    └── clinical.ts                     # Complete clinical & report TypeScript schemas
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification Commands

```bash
# Type check
npx tsc --noEmit

# Lint check
npm run lint

# Production build
npm run build
```
