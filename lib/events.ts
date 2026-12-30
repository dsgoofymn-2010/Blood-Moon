export const eventTypes = ["CTF", "Workshop", "Webinar"] as const;

// Only carry an event ID through sign-in, never an external destination.
export function joinEventId(value: unknown) {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(value) ? value : "";
}

export interface CommunityEvent {
  id: string;
  name: string;
  type: typeof eventTypes[number];
  // Keep the editor's local wall time and explicit offset together.
  startsAt: string;
  ended?: boolean;
  url: string;
  description: string;
}
