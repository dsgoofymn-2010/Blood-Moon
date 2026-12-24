export interface Competition {
  id: string;
  name: string;
  year: number;
  rank: number;
  /** Event score listed on the team's CTFtime record. Not a rating. */
  points: number;
  /** CTFtime rating points contributed by this event. */
  ratingPoints: number;
  /** Official CTFtime event page supplied by the team. */
  url: string;
}

export const competitionMeta = {
  recordYear: 2026,
  source: "Team-supplied CTFtime 2026 record",
  updated: "2026-12-23",
  notes: {
    points: "CTF Points are the event score shown on the CTFtime record.",
    ratingPoints:
      "Rating Points are the CTFtime rating contribution for that event. They are not the same as CTF Points.",
  },
} as const;

export const competitions: Competition[] = [
  {
    id: "backdoorctf-2026",
    name: "BackdoorCTF 2026",
    year: 2026,
    rank: 463,
    points: 571,
    ratingPoints: 3.942,
    url: "https://ctftime.org/event/3472",
  },
  {
    id: "l3m0n-ctf-2026-quals",
    name: "L3m0n CTF 2026 Quals",
    year: 2026,
    rank: 64,
    points: 6897,
    ratingPoints: 12.922,
    url: "https://ctftime.org/event/3485",
  },
  {
    id: "h7ctf-2026-quals",
    name: "H7CTF 2026 Quals",
    year: 2026,
    rank: 662,
    points: 480,
    ratingPoints: 1.391,
    url: "https://ctftime.org/event/3093",
  },
  {
    id: "tfc-ctf-2026",
    name: "TFC CTF 2026",
    year: 2026,
    rank: 274,
    points: 360,
    ratingPoints: 3.32,
    url: "https://ctftime.org/event/3344",
  },
  {
    id: "compfest-ctf-2026",
    name: "COMPFEST CTF 2026",
    year: 2026,
    rank: 270,
    points: 110,
    ratingPoints: 4.585,
    url: "https://ctftime.org/event/3290",
  },
  {
    id: "n1ph3rs-3-0-ctf",
    name: "$N1PH€RS 3.0 CTF",
    year: 2026,
    rank: 36,
    points: 1177,
    ratingPoints: 6.152,
    url: "https://ctftime.org/event/3397",
  },
  {
    id: "scriptctf-2026",
    name: "scriptCTF 2026",
    year: 2026,
    rank: 381,
    points: 665,
    ratingPoints: 1.007,
    url: "https://ctftime.org/event/3052",
  },
  {
    id: "tjctf-2026",
    name: "TJCTF 2026",
    year: 2026,
    rank: 904,
    points: 1,
    ratingPoints: 0.076,
    url: "https://ctftime.org/event/3195",
  },
];

export const TOP_FINISH_THRESHOLD = 100;

export interface TeamStats {
  registeredMembers: number;
  recordedCompetitions: number;
  ratingPointsTotal: number;
  bestPlacement: number | null;
  top100Finishes: number;
}

export function sumRatingPoints(list: Competition[]): number {
  return Number(list.reduce((total, event) => total + event.ratingPoints, 0).toFixed(3));
}

export function getBestPlacement(list: Competition[]): number | null {
  if (list.length === 0) return null;
  return Math.min(...list.map((event) => event.rank));
}

export function getTopFinishes(list: Competition[]): Competition[] {
  return list
    .filter((event) => event.rank <= TOP_FINISH_THRESHOLD)
    .sort((a, b) => a.rank - b.rank);
}

export function getCompetitionYears(list: Competition[]): number[] {
  return Array.from(new Set(list.map((event) => event.year))).sort((a, b) => b - a);
}

export function getCompetitionById(id: string): Competition | undefined {
  return competitions.find((event) => event.id === id);
}
