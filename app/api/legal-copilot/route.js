import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";

function pickModel() {
  const provider = (process.env.AI_PROVIDER || "").toLowerCase();
  const groqApiKey = process.env.GROQ_API_KEY;
  const googleApiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  if ((provider === "groq" || (!provider && groqApiKey)) && groqApiKey) {
    const groq = createGroq({ apiKey: groqApiKey });
    return groq(process.env.GROQ_MODEL || "llama-3.3-70b-versatile");
  }

  if (googleApiKey) {
    const google = createGoogleGenerativeAI({ apiKey: googleApiKey });
    return google(process.env.GOOGLE_MODEL || "gemini-2.0-flash");
  }

  return null;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const messages = Array.isArray(body?.messages) ? body.messages : [];

    const lastUser = [...messages].reverse().find((m) => m?.role === "user");
    const question = String(lastUser?.content || "").trim();
    if (!question) {
      return Response.json({ ok: false, error: "Missing question" }, { status: 400 });
    }

    const model = pickModel();
    if (!model) {
      return Response.json(
        { ok: false, error: "No AI API key set. Add GROQ_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY." },
        { status: 500 },
      );
    }

    const transcript = messages
      .filter((m) => m?.role === "user" || m?.role === "assistant")
      .slice(-10)
      .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${String(m.content || "")}`)
      .join("\n");

    const prompt = `You are DocFlow Legal Copilot for Indian legal drafting support.
Provide concise, practical legal guidance in plain English.
Do not ask for tool calls, JSON, or code blocks unless asked.
If relevant, mention Indian legal context briefly.

Conversation so far:
${transcript}

Now answer the latest user question clearly:`;

    const { text } = await generateText({ model, prompt });
    return Response.json({ ok: true, answer: text?.trim() || "" });
  } catch (error) {
    return Response.json(
      { ok: false, error: error?.message || "Legal copilot request failed" },
      { status: 500 },
    );
  }
}
