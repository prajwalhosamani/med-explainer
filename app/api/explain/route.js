export const runtime = "nodejs";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request) {
  try {
    const { documentText } = await request.json();

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: `You are a helpful medical document assistant. 
Explain health documents in plain English (6th grade reading level).
Always return your response in this exact structure:
1. What this document is (1-2 sentences)
2. Key findings (bullet list, plain language)
3. Values to pay attention to (flag anything abnormal and why it matters)
4. What to do next (concrete action steps)
5. Questions to ask your doctor (3-5 specific questions)

Important: You are NOT providing medical advice. Always remind the user to consult their doctor.`,
      messages: [
        {
          role: "user",
          content: `Please explain this medical document:\n\n${documentText}`,
        },
      ],
    });

    return Response.json({ result: message.content[0].text });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}