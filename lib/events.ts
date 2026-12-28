export const eventTypes = ["CTF", "Workshop", "Webinar"] as const;

export interface CommunityEvent {
  id: string;
  name: string;
  type: typeof eventTypes[number];
  // Keep the editor's local wall time and explicit offset together.
  startsAt: string;
  url: string;
  description: string;
}
