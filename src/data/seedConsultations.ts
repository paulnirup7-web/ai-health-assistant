import { generateClinicalAssessment, generateFollowUpQuestions } from "@/lib/clinicalEngine";
import { ClinicalIntakeData, ConsultationRecord } from "@/types/clinical";

function buildSeedRecord(
  id: string,
  createdAt: string,
  patientLabel: string,
  intakeWithoutAnswers: Omit<ClinicalIntakeData, "followUpQuestions" | "followUpAnswers">,
  selectedOptions: string[]
): ConsultationRecord {
  const followUpQuestions = generateFollowUpQuestions(
    intakeWithoutAnswers.profile,
    intakeWithoutAnswers.symptoms,
    intakeWithoutAnswers.history
  );

  const followUpAnswers = followUpQuestions.map((q, idx) => ({
    questionId: q.id,
    question: q.question,
    selectedOption: selectedOptions[idx] ?? q.options[0],
    isRedFlagCheck: q.isRedFlagCheck,
  }));

  const fullIntake: ClinicalIntakeData = {
    ...intakeWithoutAnswers,
    followUpQuestions,
    followUpAnswers,
  };

  const report = generateClinicalAssessment(fullIntake);

  return {
    id,
    createdAt,
    patientLabel,
    isSeed: true,
    intake: fullIntake,
    report,
  };
}

export function getSeedConsultations(): ConsultationRecord[] {
  const seed1 = buildSeedRecord(
    "seed-viral-pharyngitis-01",
    "2026-12-03T09:30:00.000Z",
    "32y Female · Acute Throat Pain & Mild Fever",
    {
      profile: {
        age: 32,
        biologicalSex: "female",
        genderIdentity: "Woman",
        heightCm: 165,
        weightKg: 61,
        bmi: 22.4,
        bmiCategory: "Normal weight",
        pregnancyLactationStatus: "not_pregnant",
        occupationActivityLevel: "moderate",
        occupationRole: "Elementary School Teacher",
        regionClimate: "temperate",
      },
      symptoms: {
        primarySymptoms: ["Cough / Sore Throat", "Fever", "Fatigue"],
        chiefComplaint:
          "Scratchy sore throat that turned into mild fever, nasal congestion, and dry cough over the last 3 days.",
        onsetType: "gradual",
        durationValue: 3,
        durationUnit: "days",
        pattern: "intermittent",
        severity: 4,
        symptomQuality: ["Dry", "Aching"],
        aggravatingFactors: ["Swallowing", "Deep breathing / coughing"],
        aggravatingNotes: "Throat feels drier in the morning.",
        relievingFactors: ["Hydration / warm fluids", "Rest / lying down"],
        relievingNotes: "Warm tea and salt-water gargles help for a couple of hours.",
      },
      history: {
        chronicConditions: [],
        otherConditions: "",
        currentMedications: "Acetaminophen 500 mg as needed (once yesterday)",
        supplements: "Vitamin D3 1000 IU daily",
        allergies: {
          drug: "None known",
          food: "None known",
          environmental: "Mild spring pollen",
        },
        recentTravelOrExposure: "Several students in class had colds this week",
        sleepQuality: "fair",
        stressLevel: "moderate",
        hydrationLevel: "moderate",
        substanceUse: {
          tobacco: "never",
          alcohol: "occasional",
          caffeine: "low",
        },
      },
    },
    [
      "Low-grade (< 38.0°C / 100.4°F) or subjective warmth only",
      "Runny nose, nasal congestion, and mild body aches",
      "Yes — tolerating fluids well and managing normal routines",
      "Gradually improving or plateaued with rest and fluids",
    ]
  );

  const seed2 = buildSeedRecord(
    "seed-headache-migraine-02",
    "2026-12-04T15:15:00.000Z",
    "28y Male · Screen & Sleep-Triggered Headache",
    {
      profile: {
        age: 28,
        biologicalSex: "male",
        genderIdentity: "Man",
        heightCm: 178,
        weightKg: 76,
        bmi: 24.0,
        bmiCategory: "Normal weight",
        pregnancyLactationStatus: "not_applicable",
        occupationActivityLevel: "sedentary",
        occupationRole: "Software Engineer",
        regionClimate: "urban_high_aqi",
      },
      symptoms: {
        primarySymptoms: ["Headache", "Fatigue"],
        chiefComplaint:
          "Persistent band-like pressure and throbbing behind my eyes after 11-hour coding days and short sleep.",
        onsetType: "gradual",
        durationValue: 4,
        durationUnit: "days",
        pattern: "worsening",
        severity: 6,
        symptomQuality: ["Throbbing", "Pressure / Tightness"],
        aggravatingFactors: ["Screen time / bright light", "Stress / lack of sleep"],
        aggravatingNotes: "Peaks around 4 PM while looking at dual monitors.",
        relievingFactors: ["Dark quiet room", "Rest / lying down"],
        relievingNotes: "Improves somewhat after lying down in a dark room.",
      },
      history: {
        chronicConditions: ["Migraine History"],
        otherConditions: "",
        currentMedications: "None daily",
        supplements: "Magnesium glycinate occasionally",
        allergies: {
          drug: "Penicillin (mild rash in childhood)",
          food: "None known",
          environmental: "None known",
        },
        recentTravelOrExposure: "None; high project deadline sprint this week",
        sleepQuality: "poor",
        stressLevel: "high",
        hydrationLevel: "low",
        substanceUse: {
          tobacco: "never",
          alcohol: "occasional",
          caffeine: "high",
        },
      },
    },
    [
      "Light/sound sensitivity or mild visual aura only",
      "Yes — prolonged screen use, poor sleep, or neck tension",
      "Managing fluids, but reduced stamina and needing extra rest",
      "Fluctuating — better during parts of the day, worse later",
    ]
  );

  const seed3 = buildSeedRecord(
    "seed-exertional-gi-03",
    "2026-12-05T11:45:00.000Z",
    "52y Male · Exertional & Post-Meal Chest/Epigastric Discomfort",
    {
      profile: {
        age: 52,
        biologicalSex: "male",
        genderIdentity: "Man",
        heightCm: 175,
        weightKg: 89,
        bmi: 29.1,
        bmiCategory: "Overweight",
        pregnancyLactationStatus: "not_applicable",
        occupationActivityLevel: "light",
        occupationRole: "Operations Manager",
        regionClimate: "temperate",
      },
      symptoms: {
        primarySymptoms: ["Chest Discomfort", "Abdominal Pain"],
        chiefComplaint:
          "Burning tightness in the upper stomach and lower chest noticed both after late spicy dinners and during brisk uphill walks.",
        onsetType: "gradual",
        durationValue: 2,
        durationUnit: "days",
        pattern: "intermittent",
        severity: 6,
        symptomQuality: ["Burning", "Pressure / Tightness"],
        aggravatingFactors: ["Physical exertion", "Eating / heavy meals", "Lying flat"],
        aggravatingNotes: "Lasts 5–10 minutes on brisk walks, settles when stopping.",
        relievingFactors: ["Rest / lying down", "Sitting upright", "Antacids / bland food"],
        relievingNotes: "Liquid antacid helped partially last night, rest relieves walking tightness.",
      },
      history: {
        chronicConditions: ["Hypertension", "GERD / Gastritis"],
        otherConditions: "Borderline elevated LDL cholesterol noted last year",
        currentMedications: "Lisinopril 10 mg daily, Ibuprofen 400 mg past 4 days for knee ache",
        supplements: "Fish oil 1000 mg daily",
        allergies: {
          drug: "Sulfa drugs",
          food: "None known",
          environmental: "None known",
        },
        recentTravelOrExposure: "None",
        sleepQuality: "disrupted",
        stressLevel: "high",
        hydrationLevel: "moderate",
        substanceUse: {
          tobacco: "former",
          alcohol: "moderate",
          caffeine: "moderate",
        },
      },
    },
    [
      "Mild tightness with exertion only",
      "Worse with exertion, improves within minutes of rest",
      "Upper central (epigastric) burning, no vomiting or bleeding",
      "Worse after heavy/spicy meals or recent NSAID use",
      "Fluctuating — better during parts of the day, worse later",
    ]
  );

  return [seed3, seed2, seed1];
}
