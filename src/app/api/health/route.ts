import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isWhatsAppConfigured } from "@/lib/whatsapp";
import { isEmailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbConnected = false;
  let dbError: string | null = null;

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database connection failed";
  }

  const ttsConfigured = Boolean(
    (process.env.ELEVENLABS_API_KEY?.trim() &&
      process.env.ELEVENLABS_VOICE_ID?.trim()) ||
      process.env.OPENAI_API_KEY?.trim()
  );

  return NextResponse.json(
    {
      status: dbConnected ? "ok" : "degraded",
      database: {
        connected: dbConnected,
        error: process.env.NODE_ENV === "development" ? dbError : undefined,
      },
      integrations: {
        whatsappConfigured: isWhatsAppConfigured(),
        emailConfigured: isEmailConfigured(),
        ttsConfigured,
      },
      timestamp: new Date().toISOString(),
    },
    { status: dbConnected ? 200 : 503 }
  );
}
