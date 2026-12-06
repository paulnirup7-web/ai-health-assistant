import { NextRequest, NextResponse } from "next/server";
import { generateFollowUpQuestions } from "@/lib/clinicalEngine";
import {
  MedicalHistoryLifestyle,
  PatientProfile,
  SymptomParameters,
} from "@/types/clinical";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      profile?: PatientProfile;
      symptoms?: SymptomParameters;
      history?: MedicalHistoryLifestyle;
    };

    if (!body.profile || !body.symptoms || !body.history) {
      return NextResponse.json(
        { error: "profile, symptoms, and history are required" },
        { status: 400 }
      );
    }

    const questions = generateFollowUpQuestions(
      body.profile,
      body.symptoms,
      body.history
    );

    return NextResponse.json({ questions }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to generate follow-up questions",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
