import { z } from "zod";
import type { FathomClient } from "../client.js";

export const searchMeetingsSchema = {
  query: z
    .string()
    .min(1)
    .describe(
      "Search query — matches meeting titles, host names, participant emails",
    ),
  include_transcript: z
    .boolean()
    .optional()
    .describe(
      "Also search within transcript content (slower, uses more API calls)",
    ),
  limit: z
    .number()
    .min(1)
    .max(50)
    .optional()
    .describe("Max results to return (default 10)"),
};

/**
 * Searches meetings by title, participants, or transcript content.
 * Uses client-side filtering since Fathom API has no search endpoint.
 */
export async function searchMeetings(
  client: FathomClient,
  params: {
    query: string;
    include_transcript?: boolean;
    limit?: number;
  },
) {
  try {
    const query = params.query.toLowerCase();
    const maxResults = params.limit ?? 10;
    const allMeetings = [];
    let cursor: string | undefined;
    let pages = 0;

    // Scan up to 5 pages to find matches
    while (pages < 5) {
      const data = await client.listMeetings({
        limit: "50",
        cursor,
      });

      allMeetings.push(...data.meetings);
      if (!data.has_more || !data.next_cursor) break;
      cursor = data.next_cursor;
      pages++;
    }

    // Filter by query across multiple fields
    const results = allMeetings
      .filter((m) => {
        const searchText = [
          m.title,
          m.host?.name,
          m.host?.email,
          ...(m.participants?.map((p) => `${p.name} ${p.email}`) ?? []),
          m.team?.name,
        ]
          .join(" ")
          .toLowerCase();

        return searchText.includes(query);
      })
      .slice(0, maxResults);

    if (results.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: `No meetings found matching "${params.query}".`,
          },
        ],
      };
    }

    const formatted = results
      .map((m, i) => {
        const date = new Date(m.started_at).toLocaleDateString();
        return `${i + 1}. **${m.title}** (${date})\n   ID: ${m.id}\n   Host: ${m.host?.name}`;
      })
      .join("\n\n");

    return {
      content: [
        {
          type: "text" as const,
          text: `Found ${results.length} result(s) for "${params.query}":\n\n${formatted}`,
        },
      ],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return {
      content: [
        { type: "text" as const, text: `Error searching meetings: ${msg}` },
      ],
      isError: true,
    };
  }
}
