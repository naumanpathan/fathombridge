import type {
  FathomMeetingsResponse,
  FathomTranscript,
  FathomSummary,
  FathomTeamsResponse,
  FathomMeeting,
} from "./types.js";

const BASE_URL = "https://api.fathom.video/v1";

/**
 * Creates an authenticated Fathom API client
 * @param apiKey - Fathom API key from environment
 */
export function createFathomClient(apiKey: string) {
  const headers = {
    "X-Api-Key": apiKey,
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  /**
   * Makes an authenticated GET request to the Fathom API
   */
  async function get<T>(
    path: string,
    params?: Record<string, string>,
  ): Promise<T> {
    const url = new URL(`${BASE_URL}${path}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined) url.searchParams.set(k, v);
      });
    }

    const response = await fetch(url.toString(), { headers });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(
        `Fathom API error ${response.status}: ${error.message ?? response.statusText}`,
      );
    }

    return response.json() as Promise<T>;
  }

  return {
    /** List meetings with optional filters */
    listMeetings: (params?: {
      limit?: string;
      cursor?: string;
      from?: string;
      to?: string;
      team_id?: string;
    }) =>
      get<FathomMeetingsResponse>(
        "/meetings",
        params as Record<string, string>,
      ),

    /** Get a specific meeting by ID */
    getMeeting: (id: string) => get<FathomMeeting>(`/meetings/${id}`),

    /** Get full transcript for a meeting */
    getTranscript: (meetingId: string) =>
      get<FathomTranscript>(`/meetings/${meetingId}/transcript`),

    /** Get AI summary and action items */
    getSummary: (meetingId: string) =>
      get<FathomSummary>(`/meetings/${meetingId}/summary`),

    /** List all teams */
    listTeams: () => get<FathomTeamsResponse>("/teams"),
  };
}

export type FathomClient = ReturnType<typeof createFathomClient>;
