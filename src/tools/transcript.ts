import { z } from "zod";
import type { FathomClient } from "../client.js";

export const getTranscriptSchema = {
  meeting_id: z
    .string()
    .describe("The Fathom meeting ID (get from list_meetings)"),
};

/**
 * Retrieves and formats the full meeting transcript
 * with speaker labels and timestamps
 */
export async function getTranscript(
  client: FathomClient,
  params: { meeting_id: string },
) {
  try {
    const data = await client.getTranscript(params.meeting_id);

    if (!data.segments || data.segments.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: "Transcript is empty or not yet available. Try again in a few minutes.",
          },
        ],
      };
    }

    const formatted = data.segments
      .map((seg) => `**${seg.speaker}** [${seg.timestamp}]\n${seg.text}`)
      .join("\n\n");

    return {
      content: [
        {
          type: "text" as const,
          text: `# Transcript\nMeeting ID: ${params.meeting_id}\n\n${formatted}`,
        },
      ],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return {
      content: [
        { type: "text" as const, text: `Error fetching transcript: ${msg}` },
      ],
      isError: true,
    };
  }
}
