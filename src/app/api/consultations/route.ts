import { NextRequest, NextResponse } from "next/server";
import {
  readConsultations,
  resetSeedConsultations,
  saveConsultation,
} from "@/lib/storage";
import { ConsultationRecord } from "@/types/clinical";

export async function GET() {
  try {
    const consultations = await readConsultations();
    return NextResponse.json({ consultations }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to load consultations",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<ConsultationRecord>;
    if (!body || !body.intake || !body.report) {
      return NextResponse.json(
        { error: "Missing intake or report payload" },
        { status: 400 }
      );
    }

    const record: ConsultationRecord = {
      id: body.id || `consult-${Date.now()}`,
      createdAt: body.createdAt || new Date().toISOString(),
      patientLabel:
        body.patientLabel ||
        `${body.intake.profile.age}y · ${body.intake.symptoms.primarySymptoms.slice(0, 2).join(", ") || "Consultation"}`,
      isSeed: false,
      intake: body.intake,
      report: body.report,
    };

    const saved = await saveConsultation(record);
    return NextResponse.json({ consultation: saved }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to save consultation",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const reset = request.nextUrl.searchParams.get("reset");
    if (reset === "true") {
      const consultations = await resetSeedConsultations();
      return NextResponse.json({ consultations }, { status: 200 });
    }
    return NextResponse.json(
      { error: "Specify ?reset=true to restore sample consultations" },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to reset consultations",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
