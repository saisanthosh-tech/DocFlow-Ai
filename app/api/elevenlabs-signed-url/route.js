/**
 * Deprecated endpoint kept for backward compatibility.
 * Voice provider integration is intentionally disabled by default.
 *
 * GET /api/elevenlabs-signed-url
 */
export async function GET() {
  return Response.json(
    {
      error: "This integration is disabled",
      alternatives: [
        "Use browser-native dictation (Web Speech API)",
        "Use a provider-agnostic server route if cloud STT is needed",
      ],
    },
    { status: 410 },
  );
}
