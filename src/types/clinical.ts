export type BiologicalSex = "female" | "male" | "intersex";

export type PregnancyLactationStatus =
  | "not_applicable"
  | "not_pregnant"
  | "pregnant"
  | "lactating"
  | "unsure";

export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "vigorous"
  | "shift_work";

export type RegionClimate =
  | "temperate"
  | "tropical_humid"
  | "arid_dry"
  | "cold_alpine"
  | "urban_high_aqi";

export interface PatientProfile {
  age: number;
  biologicalSex: BiologicalSex;
  genderIdentity: string;
  heightCm: number;
  weightKg: number;
  bmi: number;
  bmiCategory: "Underweight" | "Normal weight" | "Overweight" | "Obesity";
  pregnancyLactationStatus: PregnancyLactationStatus;
  occupationActivityLevel: ActivityLevel;
  occupationRole: string;
  regionClimate: RegionClimate;
}

export type OnsetType = "sudden" | "gradual";
export type DurationUnit = "hours" | "days" | "weeks";
export type SymptomPattern =
  | "constant"
  | "intermittent"
  | "worsening"
  | "nocturnal";

export interface SymptomParameters {
  primarySymptoms: string[];
  chiefComplaint: string;
  onsetType: OnsetType;
  durationValue: number;
  durationUnit: DurationUnit;
  pattern: SymptomPattern;
  severity: number; // 1 - 10
  symptomQuality: string[];
  aggravatingFactors: string[];
  aggravatingNotes: string;
  relievingFactors: string[];
  relievingNotes: string;
}

export type SleepQuality = "good" | "fair" | "poor" | "disrupted";
export type StressLevel = "low" | "moderate" | "high" | "severe";
export type HydrationLevel =
  | "well_hydrated"
  | "moderate"
  | "low"
  | "dehydrated";

export interface SubstanceUse {
  tobacco: "never" | "former" | "current";
  alcohol: "none" | "occasional" | "moderate" | "heavy";
  caffeine: "none" | "low" | "moderate" | "high";
}

export interface AllergiesInfo {
  drug: string;
  food: string;
  environmental: string;
}

export interface MedicalHistoryLifestyle {
  chronicConditions: string[];
  otherConditions: string;
  currentMedications: string;
  supplements: string;
  allergies: AllergiesInfo;
  recentTravelOrExposure: string;
  sleepQuality: SleepQuality;
  stressLevel: StressLevel;
  hydrationLevel: HydrationLevel;
  substanceUse: SubstanceUse;
}

export interface FollowUpQuestion {
  id: string;
  category: string;
  question: string;
  clinicalRationale: string;
  options: string[];
  allowCustom: boolean;
  isRedFlagCheck?: boolean;
}

export interface FollowUpAnswer {
  questionId: string;
  question: string;
  selectedOption: string;
  customText?: string;
  isRedFlagCheck?: boolean;
}

export interface ClinicalIntakeData {
  profile: PatientProfile;
  symptoms: SymptomParameters;
  history: MedicalHistoryLifestyle;
  followUpQuestions: FollowUpQuestion[];
  followUpAnswers: FollowUpAnswer[];
}

export type TriageLevel = "routine" | "clinic" | "same-day" | "emergency";

export interface DifferentialPossibility {
  condition: string;
  likelihood: "High" | "Moderate" | "Low";
  summary: string;
  supportingFactors: string[];
  lessLikelyFactors: string[];
}

export interface FactorTraceability {
  domain: string;
  parameterSummary: string;
  clinicalImpact: string;
}

export interface ActionableNextSteps {
  monitoringChecklist: string[];
  safeSelfCare: string[];
  clinicianWorkupConsidered: string[];
  questionsForDoctor: string[];
}

export interface ClinicalReport {
  triageLevel: TriageLevel;
  triageTitle: string;
  triageSummary: string;
  redFlagWarnings: string[];
  clinicalSummary: string;
  differentialPossibilities: DifferentialPossibility[];
  keyFactorsConsidered: FactorTraceability[];
  actionableNextSteps: ActionableNextSteps;
  disclaimerNote: string;
}

export interface ConsultationRecord {
  id: string;
  createdAt: string;
  patientLabel: string;
  isSeed?: boolean;
  intake: ClinicalIntakeData;
  report: ClinicalReport;
}

export const PRIMARY_SYMPTOM_OPTIONS = [
  "Fever",
  "Headache",
  "Chest Discomfort",
  "Shortness of Breath",
  "Abdominal Pain",
  "Cough / Sore Throat",
  "Dizziness",
  "Fatigue",
  "Skin Rash",
  "Joint Pain",
] as const;

export const SYMPTOM_QUALITY_OPTIONS = [
  "Sharp",
  "Dull",
  "Throbbing",
  "Burning",
  "Pressure / Tightness",
  "Dry",
  "Productive",
  "Cramping",
  "Aching",
  "Tingling",
] as const;

export const AGGRAVATING_FACTOR_OPTIONS = [
  "Physical exertion",
  "Deep breathing / coughing",
  "Eating / heavy meals",
  "Lying flat",
  "Standing up quickly",
  "Screen time / bright light",
  "Swallowing",
  "Movement / joint loading",
  "Stress / lack of sleep",
] as const;

export const RELIEVING_FACTOR_OPTIONS = [
  "Rest / lying down",
  "Hydration / warm fluids",
  "Sitting upright",
  "Dark quiet room",
  "Over-the-counter analgesic",
  "Antacids / bland food",
  "Warm or cold compress",
  "Fresh air / slow breathing",
] as const;

export const CHRONIC_CONDITION_OPTIONS = [
  "Hypertension",
  "Type 2 / Type 1 Diabetes",
  "Asthma / COPD",
  "Thyroid Disorder",
  "Coronary / Cardiac History",
  "Migraine History",
  "GERD / Gastritis",
  "Autoimmune / Rheumatologic",
  "Kidney / Liver Condition",
  "Anxiety / Depression",
] as const;

export const CLINICAL_DISCLAIMER_TEXT =
  "Clinical Informational Disclaimer: This system provides structured health information and educational guidance—not a licensed medical diagnosis, treatment plan, or prescription. Always consult a qualified healthcare professional for medical decisions, and seek emergency care immediately for severe or life-threatening symptoms.";
