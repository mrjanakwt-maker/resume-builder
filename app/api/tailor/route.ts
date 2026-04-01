import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { resume, jobDescription } = await req.json();

    if (!resume || resume.trim().length < 50) {
      return NextResponse.json({ error: "Please paste your resume (at least 50 characters)." }, { status: 400 });
    }
    if (!jobDescription || jobDescription.trim().length < 50) {
      return NextResponse.json({ error: "Please paste the job description (at least 50 characters)." }, { status: 400 });
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: `You are an expert resume writer and ATS optimization specialist. You will receive a user's current resume and a job description they want to apply to. Rewrite their resume tailored for this specific job. Optimize for ATS. Keep it truthful. Use the job description keywords naturally. Convert generic bullets into achievement-based statements. Score the match.

Respond ONLY with this exact JSON format, no other text, no markdown backticks:
{"tailored_resume": "<the complete rewritten resume as plain text>", "ats_score": <number 0-100>, "improvements": [{"category": "Keywords added", "detail": "<detail>"}, {"category": "Skills aligned", "detail": "<detail>"}, {"category": "Experience optimized", "detail": "<detail>"}, {"category": "Format improvements", "detail": "<detail>"}], "keywords_matched": ["kw1", "kw2", "kw3", "kw4", "kw5"], "keywords_missing": ["kw1"], "summary": "<2 sentence summary>"}

CURRENT RESUME:
${resume}

JOB DESCRIPTION:
${jobDescription}`,
        },
      ],
    });

    const raw = message.content[0].type === "text" ? message.content[0].text : "";
    const cleaned = raw.replace(/\`\`\`json|\`\`\`/g, "").trim();
    const result = JSON.parse(cleaned);
    return NextResponse.json(result);
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json({ error: "Failed to tailor resume. Please try again." }, { status: 500 });
  }
}
