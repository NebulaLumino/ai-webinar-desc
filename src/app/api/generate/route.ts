import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { topic, hostName, hostTitle, audience, goal, format } = await req.json();
    if (!topic?.trim()) {
      return NextResponse.json({ error: "Webinar topic is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert event marketing copywriter. Write compelling webinar descriptions that drive registrations.`,
        },
        {
          role: "user",
          content: `Write a complete webinar description package for:

**Topic:** ${topic}
**Host Name:** ${hostName || "Expert presenter"}
**Host Title:** ${hostTitle || "Industry expert"}
**Target Audience:** ${audience || "Professionals in the field"}
**Format:** ${format || "Live webinar with Q&A"}
**Registration Goal:** ${goal || "Drive sign-ups and qualified leads"}

Generate ALL of the following:

## 1. Registration Page Description (150-200 words)
Compelling intro paragraph that:
- Opens with a hook (startling statistic, provocative question, or bold claim)
- Explains the transformation attendees will experience
- Lists 3-5 specific takeaways with bullet points
- Establishes host credibility
- Creates urgency (limited seats, time-sensitive insight)

## 2. Short Description (50-75 words)
For email, social, and event listings.

## 3. Email Invitation Subject Lines (5 variants)
A/B testable subject lines.

## 4. Email Invitation Body (150 words)
Professional email copy that drives registration click-through.

## 5. Social Media Posts

### LinkedIn Post
[2-3 sentence post with CTA]

### Twitter/X Post
[280-char version with CTA]

### Facebook Post
[Short engaging post]

## 6. Follow-up Reminder Email Subject Lines (3 variants)
For sending 1 day and 1 hour before the event.

---

Make every word count. Focus on what attendees WILL GET, not just what the webinar IS.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.72,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed." }, { status: 500 });
  }
}
