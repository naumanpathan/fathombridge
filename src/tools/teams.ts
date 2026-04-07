import { z } from "zod";
import type { FathomClient } from "../client.js";

export const listTeamsSchema = {};

/**
 * Lists all teams in the Fathom organization
 */
export async function listTeams(client: FathomClient) {
  try {
    const data = await client.listTeams();

    if (!data.teams?.length) {
      return {
        content: [{ type: "text" as const, text: "No teams found." }],
      };
    }

    const formatted = data.teams
      .map((t, i) => `${i + 1}. **${t.name}** (ID: ${t.id})`)
      .join("\n");

    return {
      content: [
        {
          type: "text" as const,
          text: `Found ${data.teams.length} team(s):\n\n${formatted}`,
        },
      ],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return {
      content: [{ type: "text" as const, text: `Error listing teams: ${msg}` }],
      isError: true,
    };
  }
}
