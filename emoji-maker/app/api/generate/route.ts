import { NextResponse } from "next/server";
import Replicate from "replicate";

type GenerateRequest = {
  prompt?: string;
};

export async function POST(request: Request) {
  try {
    const body: GenerateRequest = await request.json();
    const prompt = (body.prompt || "").toString().trim();

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json(
        { error: "Missing REPLICATE_API_TOKEN. Add it to .env.local and restart dev server." },
        { status: 500 }
      );
    }

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

    const input: Record<string, unknown> = {
      prompt,
      apply_watermark: false,
    };

    const model =
      "fofr/sdxl-emoji:dee76b5afde21b0f01ed7925f0665b7e879c50ee718c5f78a9d38e04d523cc5e";

    const output = (await replicate.run(model, { input })) as Array<
      { url: () => string } | string
    >;

    const urls: string[] = output.map((item) => {
      if (typeof item === "string") return item;
      try {
        return item.url();
      } catch {
        return "";
      }
    }).filter(Boolean);

    return NextResponse.json({ urls });
  } catch (error) {
    console.error("/api/generate error", error);
    const message = (error as Error)?.message || "Failed to generate";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}


