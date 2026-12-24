import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import {
  WRITEUP_CATEGORIES,
  WRITEUP_DIFFICULTIES,
  type Heading,
  type WriteupCategory,
  type WriteupDifficulty,
  type WriteupMeta,
} from "@/data/writeups";

const WRITEUPS_DIRECTORY = path.join(process.cwd(), "content", "writeups");
const VALID_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_DATE = /^\d{4}-\d{2}-\d{2}$/;
const WORD_PATTERN = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]|[A-Za-z0-9_'-]+/g;

export interface WriteupDocument extends WriteupMeta {
  content: string;
  headings: Heading[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function calculateReadingTime(content: string): number {
  const prose = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~\-|]/g, " ");
  const words = prose.match(WORD_PATTERN)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 200));
}

export function stripMarkdownInline(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/(\*\*|__|\*|_|~~)/g, "")
    .trim();
}

export function extractHeadings(content: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let insideFence = false;

  for (const line of content.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      insideFence = !insideFence;
      continue;
    }
    if (insideFence) continue;
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const level = match[1].length === 2 ? 2 : 3;
    const text = stripMarkdownInline(match[2]);
    const id = slugger.slug(text);
    headings.push({ id, text, level });
  }

  return headings;
}

interface ParsedFrontmatter {
  title: string;
  description: string;
  date: string;
  category: WriteupCategory;
  competition: string;
  difficulty: WriteupDifficulty;
  author: string;
  tags: string[];
  readingTime: number | null;
  draft: boolean;
}

function parseFrontmatter(data: Record<string, unknown>): ParsedFrontmatter | null {
  const title = asString(data.title);
  const description = asString(data.description);
  const date = asString(data.date);
  const category = asString(data.category);
  const competition = asString(data.competition);
  const difficulty = asString(data.difficulty);
  const author = asString(data.author);

  if (!title || !description || !date || !category || !competition || !difficulty || !author) {
    return null;
  }
  if (!VALID_DATE.test(date) || Number.isNaN(new Date(`${date}T00:00:00Z`).getTime())) {
    return null;
  }
  if (!WRITEUP_CATEGORIES.includes(category as WriteupCategory)) return null;
  if (!WRITEUP_DIFFICULTIES.includes(difficulty as WriteupDifficulty)) return null;

  const rawTags = data.tags;
  const tags = Array.isArray(rawTags)
    ? rawTags
        .map((tag) => (typeof tag === "string" ? tag.trim() : ""))
        .filter((tag) => tag.length > 0)
        .slice(0, 8)
    : [];

  const rawReadingTime = data.readingTime;
  const readingTime =
    typeof rawReadingTime === "number" && Number.isFinite(rawReadingTime) && rawReadingTime > 0
      ? Math.ceil(rawReadingTime)
      : null;

  return {
    title,
    description,
    date,
    category: category as WriteupCategory,
    competition,
    difficulty: difficulty as WriteupDifficulty,
    author,
    tags,
    readingTime,
    draft: data.draft === true,
  };
}

function readWriteupFile(fileName: string): WriteupDocument | null {
  const slug = fileName.replace(/\.mdx?$/i, "");
  if (!VALID_SLUG.test(slug)) return null;

  const filePath = path.join(WRITEUPS_DIRECTORY, fileName);
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);
  if (!isRecord(parsed.data)) return null;

  const frontmatter = parseFrontmatter(parsed.data);
  if (!frontmatter) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[writeups] Skipped ${fileName}: frontmatter is incomplete or invalid.`);
    }
    return null;
  }

  return {
    slug,
    title: frontmatter.title,
    description: frontmatter.description,
    date: frontmatter.date,
    category: frontmatter.category,
    competition: frontmatter.competition,
    difficulty: frontmatter.difficulty,
    author: frontmatter.author,
    tags: frontmatter.tags,
    readingTime: frontmatter.readingTime ?? calculateReadingTime(parsed.content),
    draft: frontmatter.draft,
    content: parsed.content.trim(),
    headings: extractHeadings(parsed.content),
  };
}

export function getAllWriteups(): WriteupDocument[] {
  let entries: string[];
  try {
    entries = fs.readdirSync(WRITEUPS_DIRECTORY);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  return entries
    .filter((entry) => /\.mdx?$/i.test(entry) && !entry.startsWith("_"))
    .map(readWriteupFile)
    .filter((entry): entry is WriteupDocument => entry !== null && !entry.draft)
    .sort((a, b) => {
      const byDate = b.date.localeCompare(a.date);
      return byDate !== 0 ? byDate : a.title.localeCompare(b.title);
    });
}

/** Strips MDX source and headings so metadata can cross the server/client boundary. */
export function toWriteupMeta(writeup: WriteupDocument): WriteupMeta {
  return {
    slug: writeup.slug,
    title: writeup.title,
    description: writeup.description,
    date: writeup.date,
    category: writeup.category,
    competition: writeup.competition,
    difficulty: writeup.difficulty,
    author: writeup.author,
    tags: writeup.tags,
    readingTime: writeup.readingTime,
    draft: writeup.draft,
  };
}

export function getWriteupBySlug(slug: string): WriteupDocument | null {
  if (!VALID_SLUG.test(slug)) return null;
  return getAllWriteups().find((writeup) => writeup.slug === slug) ?? null;
}

export function getRelatedWriteups(current: WriteupDocument, limit = 3): WriteupDocument[] {
  return getAllWriteups()
    .filter((writeup) => writeup.slug !== current.slug)
    .map((writeup) => {
      let score = 0;
      if (writeup.category === current.category) score += 2;
      if (writeup.competition === current.competition) score += 2;
      if (writeup.author === current.author) score += 1;
      score += writeup.tags.filter((tag) => current.tags.includes(tag)).length;
      return { writeup, score };
    })
    .sort(
      (a, b) => b.score - a.score || b.writeup.date.localeCompare(a.writeup.date),
    )
    .slice(0, limit)
    .map(({ writeup }) => writeup);
}

export function getAdjacentWriteups(slug: string): {
  previous: WriteupMeta | null;
  next: WriteupMeta | null;
} {
  const all = getAllWriteups();
  const index = all.findIndex((writeup) => writeup.slug === slug);
  if (index === -1) return { previous: null, next: null };
  // Sorted newest first: previous in the list is newer, next is older.
  const newer = index > 0 ? all[index - 1] : null;
  const older = index < all.length - 1 ? all[index + 1] : null;
  return { previous: older, next: newer };
}

export function getArchiveFacets(writeups: WriteupDocument[]): {
  categories: string[];
  competitions: string[];
  difficulties: string[];
} {
  return {
    categories: [...WRITEUP_CATEGORIES].filter((category) =>
      writeups.some((writeup) => writeup.category === category),
    ),
    competitions: Array.from(new Set(writeups.map((writeup) => writeup.competition))).sort(
      (a, b) => a.localeCompare(b),
    ),
    difficulties: [...WRITEUP_DIFFICULTIES].filter((difficulty) =>
      writeups.some((writeup) => writeup.difficulty === difficulty),
    ),
  };
}

export function searchWriteups(
  writeups: WriteupDocument[],
  options: {
    query?: string;
    category?: string;
    competition?: string;
    difficulty?: string;
  },
): WriteupDocument[] {
  const query = options.query?.trim().toLowerCase() ?? "";
  return writeups.filter((writeup) => {
    if (options.category && options.category !== "all" && writeup.category !== options.category) {
      return false;
    }
    if (
      options.competition &&
      options.competition !== "all" &&
      writeup.competition !== options.competition
    ) {
      return false;
    }
    if (
      options.difficulty &&
      options.difficulty !== "all" &&
      writeup.difficulty !== options.difficulty
    ) {
      return false;
    }
    if (!query) return true;
    const haystack = [
      writeup.title,
      writeup.description,
      writeup.category,
      writeup.competition,
      writeup.difficulty,
      writeup.author,
      ...writeup.tags,
      writeup.content,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
}
