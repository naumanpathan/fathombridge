#!/usr/bin/env node

/**
 * FathomBridge MCP Server
 * Zero-install MCP server for Fathom meeting intelligence
 * Connect any AI CLI or IDE to your Fathom transcripts and action items
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createFathomClient } from "./client.js";
import { listMeetings, listMeetingsSchema } from "./tools/meetings.js";
import { getTranscript, getTranscriptSchema } from "./tools/transcript.js";
import { getSummary, getSummarySchema } from "./tools/summary.js";
import { searchMeetings, searchMeetingsSchema } from "./tools/search.js";
import { getActionItems, getActionItemsSchema } from "./tools/actions.js";
import { listTeams, listTeamsSchema } from "./tools/teams.js";

// Validate API key at startup
const API_KEY = process.env.FATHOM_API_KEY;
if (!API_KEY) {
  console.error(
    "Error: FATHOM_API_KEY environment variable is required.\n" +
      "Get your key from: fathom.video → Settings → Integrations → API\n" +
      'Then add to your MCP config: "FATHOM_API_KEY": "your-key"',
  );
  process.exit(1);
}

// Create API client
const fathom = createFathomClient(API_KEY);

// Create MCP server
const server = new McpServer({
  name: "fathombridge",
  version: "1.0.0",
});

// Register all tools
server.tool(
  "list_meetings",
  "List your Fathom meetings with optional date, team, and pagination filters",
  listMeetingsSchema,
  (params) => listMeetings(fathom, params),
);

server.tool(
  "get_transcript",
  "Get the full speaker-labelled, timestamped transcript for a meeting",
  getTranscriptSchema,
  (params) => getTranscript(fathom, params),
);

server.tool(
  "get_summary",
  "Get the AI-generated summary, key points, and action items for a meeting",
  getSummarySchema,
  (params) => getSummary(fathom, params),
);

server.tool(
  "search_meetings",
  "Search meetings by title, host name, or participant email",
  searchMeetingsSchema,
  (params) => searchMeetings(fathom, params),
);

server.tool(
  "get_action_items",
  "Get only the action items from a meeting — clean list with owners and due dates",
  getActionItemsSchema,
  (params) => getActionItems(fathom, params),
);

server.tool(
  "list_teams",
  "List all teams in your Fathom organization",
  listTeamsSchema,
  () => listTeams(fathom),
);

// Start server
const transport = new StdioServerTransport();
await server.connect(transport);
