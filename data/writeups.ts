export const WRITEUP_CATEGORIES = [
  "Web",
  "Crypto",
  "Forensics",
  "OSINT",
  "Reverse Engineering",
  "Pwn",
  "Blockchain",
  "Miscellaneous",
] as const;

export type WriteupCategory = (typeof WRITEUP_CATEGORIES)[number];

export const WRITEUP_DIFFICULTIES = ["Introductory", "Intermediate", "Advanced"] as const;
export type WriteupDifficulty = (typeof WRITEUP_DIFFICULTIES)[number];

export interface WriteupMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: WriteupCategory;
  competition: string;
  difficulty: WriteupDifficulty;
  author: string;
  tags: string[];
  readingTime: number;
  draft: boolean;
}

export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}
