import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";

export async function POST(req) {
  try {
    const provider = (process.env.AI_PROVIDER || "").toLowerCase();
    const groqApiKey = process.env.GROQ_API_KEY;
    const googleApiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const { action, text, context } = await req.json();

    if (!action || !text) {
      return new Response("Missing action or text", { status: 400 });
    }

    // Fallback Mock Response if no API key is set (to unblock UI testing)
    if (!groqApiKey && !googleApiKey) {
      console.warn("API Key missing, returning mock response for:", action);
      
      // Artificial delay
      await new Promise(r => setTimeout(r, 1500));
      
      let mockRes = "";
      switch (action) {
        case "simplify": mockRes = `<em>[MOCK] Simplified: This text was simplified by the AI.</em>`; break;
        case "risk": mockRes = `
<div style="padding: 12px; background: rgba(239, 68, 68, 0.1); border-left: 4px solid #ef4444; border-radius: 4px; margin: 10px 0;">
  <strong style="color: #b91c1c; font-size: 0.85rem;">⚠️ Mock Risk Scan Results</strong>
  <ul style="margin: 8px 0 0 20px; font-size: 0.8rem; color: #7f1d1d; line-height: 1.4;">
    <li>[Mock] This clause lacks a limitation of liability.</li>
    <li>[Mock] Jurisdiction is not explicitly defined.</li>
  </ul>
  <p style="margin: 8px 0 0; font-size: 0.8rem; font-weight: 600; color: #b91c1c;">Suggestion: Always specify a specific Indian court for jurisdiction.</p>
</div>`; break;
        case "translate": mockRes = `<em>[MOCK] यह पाठ एआई द्वारा अनुदित किया गया था (This text was translated).</em>`; break;
        case "summarize": mockRes = `<strong>[MOCK] Summary:</strong> This highlights the main points.`; break;
      }
      return new Response(JSON.stringify({ result: mockRes }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    let model;
    if ((provider === "groq" || (!provider && groqApiKey)) && groqApiKey) {
      const groq = createGroq({ apiKey: groqApiKey });
      model = groq(process.env.GROQ_MODEL || "llama-3.3-70b-versatile");
    } else {
      const google = createGoogleGenerativeAI({ apiKey: googleApiKey });
      model = google(process.env.GOOGLE_MODEL || "gemini-2.0-flash");
    }

    let prompt = "";

    switch (action) {
      case "simplify":
        prompt = `You are a legal expert. Rewrite the following legal text into plain, simple, easy-to-understand English. Keep the core legal meaning intact but remove archaic words (aforementioned, hereafter) and complex sentence structures.
        
Text to simplify:
"""
${text}
"""

Return ONLY the simplified text. Do not include introductory phrases or quotes.`;
        break;

      case "risk":
        prompt = `You are an expert Indian Legal Advisor. Analyze the following contract clause for potential risks, ambiguities, or missing protections.
        
Context (Document Title): ${context || "Unknown"}
Clause to analyze:
"""
${text}
"""

Provide a brief risk analysis using this exact HTML structure:
<div style="padding: 12px; background: rgba(239, 68, 68, 0.1); border-left: 4px solid #ef4444; border-radius: 4px; margin: 10px 0;">
  <strong style="color: #b91c1c; font-size: 0.85rem;">⚠️ Risk Scan Results</strong>
  <ul style="margin: 8px 0 0 20px; font-size: 0.8rem; color: #7f1d1d; line-height: 1.4;">
    <li>[Risk point 1]</li>
    <li>[Risk point 2]</li>
  </ul>
  <p style="margin: 8px 0 0; font-size: 0.8rem; font-weight: 600; color: #b91c1c;">Suggestion: [Brief suggestion to fix]</p>
</div>

Return ONLY the HTML output.`;
        break;

      case "translate":
        prompt = `You are a legal translator. Translate the following English legal text into formal Hindi (हिंदी). Maintain the professional legal tone.
        
Text to translate:
"""
${text}
"""

Return ONLY the Hindi translation. Do not include introductory phrases.`;
        break;

      case "summarize":
        prompt = `Summarize the key points of the following legal clause in 1-2 short bullet points.
        
Clause to summarize:
"""
${text}
"""

Return a short, punchy summary in plain text.`;
        break;

      default:
        return new Response("Invalid action", { status: 400 });
    }

    const { text: responseText } = await generateText({
      model,
      prompt: prompt,
    });

    return new Response(JSON.stringify({ result: responseText }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Inline AI Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
