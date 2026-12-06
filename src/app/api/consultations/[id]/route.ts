import { NextRequest, NextResponse } from "next/server";
import { deleteConsultationById, getConsultationById } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const consultation = await getConsultationById(id);
    if (!consultation) {
      return NextResponse.json(
        { error: "Consultation not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ consultation }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to read consultation",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deleted = await deleteConsultationById(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Consultation not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to delete consultation",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
