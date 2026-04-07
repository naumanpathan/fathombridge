import { z } from "zod";
import type { FathomClient } from "../client.js";

export const getActionItemsSchema = {
  meeting_id: z.string().describe("The Fathom meeting ID"),
};

/**
 * Extracts only the action items from a meeting summary
 * Returns a clean, formatted action item list
 */
export async function getActionItems(
  client: FathomClient,
  params: { meeting_id: string },
) {
  try {
    const data = await client.getSummary(params.meeting_id);

    if (!data.action_items?.length) {
      return {
        content: [
          {
            type: "text" as const,
            text: "No action items found for this meeting.",
          },
        ],
      };
    }

    const items = data.action_items
      .map((a, i) => {
        const assignee = a.assignee ? `\n   Assigned to: ${a.assignee}` : "";
        const due = a.due_date ? `\n   Due: ${a.due_date}` : "";
        return `${i + 1}. [ ] ${a.text}${assignee}${due}`;
      })
      .join("\n\n");

    return {
      content: [
        {
          type: "text" as const,
          text: `# Action Items\nMeeting ID: ${params.meeting_id}\n\n${items}`,
        },
      ],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return {
      content: [
        {
          type: "text" as const,
          text: `Error fetching action items: ${msg}`,
        },
      ],
      isError: true,
    };
  }
}
