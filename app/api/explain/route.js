export const runtime = "nodejs";

import Anthropic from "@anthropic-ai/sdk";
const pdfParse = require("pdf-parse");

const client = new Anthropic();

const SYSTEM_PROMPT = `You are a helpful medical document assistant.
Explain health documents in plain English (6th grade reading level).
Always return your response in this exact structure:

1. What this document is (1-2 sentences)
2. Key findings (bullet list, plain language)
3. Values to pay attention to (flag anything abnormal and why it matters)
4. What to do next (concrete action steps)
5. Questions to ask your doctor (3-5 specific questions)

You are NOT providing medical advice. Always remind the user to consult their doctor.`;

export async function POST(request) {
  try {
    const body = await request.json();

    let message;

    if (body.base64Image) {
      // Image file — send directly to Claude vision
      message = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: body.mediaType,
                data: body.base64Image,
              },
            },
            { type: "text", text: "Please explain this medical document." },
          ],
        }],
      });

    } else if (body.base64Pdf) {
      // PDF — extract text first then send as text
      const buffer = Buffer.from(body.base64Pdf, "base64");
      const parsed = await pdfParse(buffer);

      message = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{
          role: "user",
          content: `Please explain this medical document:\n\n${parsed.text}`,
        }],
      });

    } else {
      // Plain text fallback
      message = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{
          role: "user",
          content: `Please explain this medical document:\n\n${body.documentText}`,
        }],
      });
    }

    return Response.json({ result: message.content[0].text });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}