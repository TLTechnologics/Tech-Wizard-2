import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const speakSchema = z.object({
  text: z.string().trim().min(1).max(700),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit({
    key: `hat-speak:${ip}`,
    limit: 20,
    windowMs: 5 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded for voice synthesis." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = speakSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Text is required." }, { status: 400 });
  }

  const elevenKey = process.env.ELEVENLABS_API_KEY?.trim();
  const elevenVoice = process.env.ELEVENLABS_VOICE_ID?.trim();
  const openAiKey = process.env.OPENAI_API_KEY?.trim();

  if (elevenKey && elevenVoice) {
    try {
      const resp = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(elevenVoice)}`,
        {
          method: "POST",
          headers: {
            "xi-api-key": elevenKey,
            "Content-Type": "application/json",
            Accept: "audio/mpeg",
          },
          body: JSON.stringify({
            text: parsed.data.text,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
              stability: 0.55,
              similarity_boost: 0.78,
            },
          }),
          signal: AbortSignal.timeout(12000),
        }
      );

      if (resp.ok) {
        const audio = await resp.arrayBuffer();
        return new NextResponse(audio, {
          status: 200,
          headers: {
            "Content-Type": "audio/mpeg",
            "Cache-Control": "no-store",
          },
        });
      }
    } catch {
      // Fallback below
    }
  }

  if (openAiKey) {
    try {
      const resp = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_TTS_MODEL?.trim() || "gpt-4o-mini-tts",
          voice: process.env.OPENAI_TTS_VOICE?.trim() || "onyx",
          input: parsed.data.text,
          response_format: "mp3",
        }),
        signal: AbortSignal.timeout(12000),
      });

      if (resp.ok) {
        const audio = await resp.arrayBuffer();
        return new NextResponse(audio, {
          status: 200,
          headers: {
            "Content-Type": "audio/mpeg",
            "Cache-Control": "no-store",
          },
        });
      }
    } catch {
      // Fallback below
    }
  }

  return NextResponse.json({
    configured: false,
    fallback: "browser-speech-synthesis",
    text: parsed.data.text,
  });
}
