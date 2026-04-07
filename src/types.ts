/** Fathom Meeting object */
export interface FathomMeeting {
  id: string;
  title: string;
  started_at: string;
  ended_at: string;
  duration_seconds: number;
  recording_url?: string;
  share_url?: string;
  host: FathomParticipant;
  participants: FathomParticipant[];
  team?: FathomTeam;
}

/** Fathom Participant */
export interface FathomParticipant {
  name: string;
  email: string;
  is_external?: boolean;
}

/** Fathom Team */
export interface FathomTeam {
  id: string;
  name: string;
}

/** Fathom Transcript */
export interface FathomTranscript {
  meeting_id: string;
  segments: FathomTranscriptSegment[];
}

/** Fathom Transcript Segment */
export interface FathomTranscriptSegment {
  speaker: string;
  timestamp: string;
  text: string;
}

/** Fathom Summary */
export interface FathomSummary {
  meeting_id: string;
  overview: string;
  key_points: string[];
  action_items: FathomActionItem[];
  topics: string[];
}

/** Fathom Action Item */
export interface FathomActionItem {
  text: string;
  assignee?: string;
  due_date?: string;
}

/** Fathom Meetings List Response */
export interface FathomMeetingsResponse {
  meetings: FathomMeeting[];
  next_cursor?: string;
  has_more: boolean;
}

/** Fathom Teams Response */
export interface FathomTeamsResponse {
  teams: FathomTeam[];
}

/** API Error */
export interface FathomApiError {
  error: string;
  message: string;
  status: number;
}
