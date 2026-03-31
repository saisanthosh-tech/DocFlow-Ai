import {
  getSessionIdFromRequest as getGoogleSessionIdFromRequest,
  getSession as getGoogleSession,
} from "../../../../lib/googleIntegrationSession";
import {
  getSessionIdFromRequest as getIntegrationSessionIdFromRequest,
  getSession as getIntegrationSession,
} from "../../../../lib/integrationSession";

export async function GET(req) {
  const googleSessionId = getGoogleSessionIdFromRequest(req);
  const googleSession = getGoogleSession(googleSessionId);
  const integrationSessionId = getIntegrationSessionIdFromRequest(req);
  const integrationSession = getIntegrationSession(integrationSessionId) || {};

  return Response.json({
    ok: true,
    integrations: {
      google: {
        connected: !!googleSession?.connected,
        email: googleSession?.email || null,
      },
      slack: {
        connected: !!integrationSession?.slack?.connected,
        mode: integrationSession?.slack?.mode || null,
      },
      zoho: {
        connected: !!integrationSession?.zoho?.connected,
        mode: integrationSession?.zoho?.mode || null,
      },
      tally: {
        connected: !!integrationSession?.tally?.connected,
        mode: integrationSession?.tally?.mode || null,
      },
    },
  });
}

