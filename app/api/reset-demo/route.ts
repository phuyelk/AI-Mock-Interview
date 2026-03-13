import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";

export async function POST() {
  try {
    await prisma.$transaction([
      prisma.interviewAnswer.deleteMany({}),
      prisma.interviewQuestion.deleteMany({}),
      prisma.userSession.deleteMany({}),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to reset demo data." },
      { status: 500 },
    );
  }
}
