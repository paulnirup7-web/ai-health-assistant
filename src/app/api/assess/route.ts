import { NextRequest, NextResponse } from "next/server";
import { calculateBmi, generateClinicalAssessment } from "@/lib/clinicalEngine";
import { saveConsultation } from "@/lib/storage";
import { ClinicalIntakeData, ConsultationRecord } from "@/types/clinical";

export async function POST(request: NextRequest) {
  try {
    const intake = (await request.json()) as ClinicalIntakeData;

    if (!intake || !intake.profile || !intake.symptoms || !intake.history) {
      return NextResponse.json(
        { error: "Complete clinical intake data is required" },
        { status: 400 }
      );
    }

    // Recompute BMI server-side to ensure integrity
    const bmiStats = calculateBmi(intake.profile.heightCm, intake.profile.weightKg);
    const normalizedIntake: ClinicalIntakeData = {
      ...intake,
      profile: {
        ...intake.profile,
        bmi: bmiStats.bmi,
        bmiCategory: bmiStats.bmiCategory,
      },
    };

    const report = generateClinicalAssessment(normalizedIntake);
    const sexLabel =
      normalizedIntake.profile.biologicalSex === "female"
        ? "Female"
        : normalizedIntake.profile.biologicalSex === "male"
          ? "Male"
          : "Intersex";

    const primarySymptomSnippet =
      normalizedIntake.symptoms.primarySymptoms.slice(0, 2).join(" & ") ||
      "Clinical Consultation";

    const record: ConsultationRecord = {
      id: `consult-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      patientLabel: `${normalizedIntake.profile.age}y ${sexLabel} · ${primarySymptomSnippet}`,
      isSeed: false,
      intake: normalizedIntake,
      report,
    };

    const saved = await saveConsultation(record);
    return NextResponse.json({ consultation: saved }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to generate clinical assessment",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
