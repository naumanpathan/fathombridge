import { z } from "zod";
import type { FathomClient } from "../client.js";

/** Input schema for list_meetings tool */
export const listMeetingsSchema = {
  limit: z
    .number()
    .min(1)
    .max(100)
    .optional()
    .describe("Number of meetings to return (1-100, default 10)"),
  from_date: z
    .string()
    .optional()
    .describe("Filter meetings from this date (ISO 8601: 2026-01-01)"),
  to_date: z
    .string()
    .optional()
    .describe("Filter meetings to this date (ISO 8601: 2026-12-31)"),
  team_id: z.string().optional().describe("Filter meetings by team ID"),
  cursor: z
    .string()
    .optional()
    .describe("Pagination cursor from previous response"),
};

/**
 * Executes the list_meetings tool
 * Returns formatted meeting list with metadata
 */
export async function listMeetings(
  client: FathomClient,
  params: {
    limit?: number;
    from_date?: string;
    to_date?: string;
    team_id?: string;
    cursor?: string;
  },
) {
  try {
    const data = await client.listMeetings({
      limit: params.limit?.toString() ?? "10",
      from: params.from_date,
      to: params.to_date,
      team_id: params.team_id,
      cursor: params.cursor,
    });

    if (!data.meetings || data.meetings.length === 0) {
      return {
        content: [{ type: "text" as const, text: "No meetings found." }],
      };
    }

    const formatted = data.meetings.map((m, i) => {
      const date = new Date(m.started_at).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const duration = Math.round(m.duration_seconds / 60);
      const participants =
        m.participants?.map((p) => p.name).join(", ") ?? "None";

      return [
        `${i + 1}. **${m.title}**`,
        `   ID: ${m.id}`,
        `   Date: ${date}`,
        `   Duration: ${duration} minutes`,
        `   Host: ${m.host?.name ?? "Unknown"}`,
        `   Participants: ${participants}`,
        m.share_url ? `   Share: ${m.share_url}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    });

    const header = `Found ${data.meetings.length} meeting(s):`;
    const footer = data.has_more
      ? `\n\n_More meetings available. Use cursor: ${data.next_cursor}_`
      : "";

    return {
      content: [
        {
          type: "text" as const,
          text: `${header}\n\n${formatted.join("\n\n")}${footer}`,
        },
      ],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return {
      content: [
        { type: "text" as const, text: `Error listing meetings: ${msg}` },
      ],
      isError: true,
    };
  }
}
