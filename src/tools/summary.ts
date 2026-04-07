import { z } from "zod";
import type { FathomClient } from "../client.js";

export const getSummarySchema = {
  meeting_id: z
    .string()
    .describe("The Fathom meeting ID (get from list_meetings)"),
};

/**
 * Retrieves AI-generated summary, key points, and action items
 */
export async function getSummary(
  client: FathomClient,
  params: { meeting_id: string },
) {
  try {
    const data = await client.getSummary(params.meeting_id);

    const sections: string[] = [
      `# Meeting Summary\nMeeting ID: ${params.meeting_id}`,
    ];

    if (data.overview) {
      sections.push(`## Overview\n${data.overview}`);
    }

    if (data.key_points?.length) {
      const points = data.key_points.map((p, i) => `${i + 1}. ${p}`).join("\n");
      sections.push(`## Key Points\n${points}`);
    }

    if (data.action_items?.length) {
      const items = data.action_items
        .map((a, i) => {
          const assignee = a.assignee ? ` _(${a.assignee})_` : "";
          const due = a.due_date ? ` — Due: ${a.due_date}` : "";
          return `${i + 1}. ${a.text}${assignee}${due}`;
        })
        .join("\n");
      sections.push(`## Action Items\n${items}`);
    }

    if (data.topics?.length) {
      sections.push(`## Topics Discussed\n${data.topics.join(", ")}`);
    }

    return {
      content: [{ type: "text" as const, text: sections.join("\n\n") }],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return {
      content: [
        { type: "text" as const, text: `Error fetching summary: ${msg}` },
      ],
      isError: true,
    };
  }
}
