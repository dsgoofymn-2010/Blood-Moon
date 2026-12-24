export interface Member {
  /** Exact CTFtime username. Rendered without case transforms. */
  username: string;
  /** URL-safe identifier used for in-app references. */
  slug: string;
  /** Official CTFtime profile URL supplied by the team. */
  profileUrl: string;
  /** Original portrait asset in public/avatars. */
  avatar: string;
  /** Artwork descriptor, not a team role or claim of specialization. */
  archetype: string;
  /** Optional fields stay null until the team supplies verified details. */
  specialization: string | null;
  bio: string | null;
  github: string | null;
  linkedin: string | null;
  website: string | null;
  joinedLabel: string | null;
}

export const members: Member[] = [
  {
    username: "OxROB1N",
    slug: "oxrob1n",
    profileUrl: "https://ctftime.org/user/270804",
    avatar: "/avatars/oxrob1n.webp",
    archetype: "Ronin in a straw kasa",
    specialization: null,
    bio: null,
    github: null,
    linkedin: null,
    website: null,
    joinedLabel: null,
  },
  {
    username: ".R4Y.",
    slug: "r4y",
    profileUrl: "https://ctftime.org/user/270928",
    avatar: "/avatars/r4y.webp",
    archetype: "Samurai behind a menpo",
    specialization: null,
    bio: null,
    github: null,
    linkedin: null,
    website: null,
    joinedLabel: null,
  },
  {
    username: "dh4r4n_07",
    slug: "dh4r4n-07",
    profileUrl: "https://ctftime.org/user/271093",
    avatar: "/avatars/dh4r4n-07.webp",
    archetype: "Shadow warrior with a katana",
    specialization: null,
    bio: null,
    github: null,
    linkedin: null,
    website: null,
    joinedLabel: null,
  },
  {
    username: "AGENT_STONE",
    slug: "agent-stone",
    profileUrl: "https://ctftime.org/user/272067",
    avatar: "/avatars/agent-stone.webp",
    archetype: "Hooded swordsman",
    specialization: null,
    bio: null,
    github: null,
    linkedin: null,
    website: null,
    joinedLabel: null,
  },
  {
    username: "_DOP_",
    slug: "dop",
    profileUrl: "https://ctftime.org/user/272085",
    avatar: "/avatars/dop.webp",
    archetype: "Armoured samurai",
    specialization: null,
    bio: null,
    github: null,
    linkedin: null,
    website: null,
    joinedLabel: null,
  },
  {
    username: "Silver_47",
    slug: "silver-47",
    profileUrl: "https://ctftime.org/user/272452",
    avatar: "/avatars/silver-47.webp",
    archetype: "Lone mountain wanderer",
    specialization: null,
    bio: null,
    github: null,
    linkedin: null,
    website: null,
    joinedLabel: null,
  },
  {
    username: "_L1LY.",
    slug: "l1ly",
    profileUrl: "https://ctftime.org/user/274084",
    avatar: "/avatars/l1ly.webp",
    archetype: "Masked shinobi",
    specialization: null,
    bio: null,
    github: null,
    linkedin: null,
    website: null,
    joinedLabel: null,
  },
  {
    username: "aadhu07v3",
    slug: "aadhu07v3",
    profileUrl: "https://ctftime.org/user/274104",
    avatar: "/avatars/aadhu07v3.webp",
    archetype: "Warrior silhouette",
    specialization: null,
    bio: null,
    github: null,
    linkedin: null,
    website: null,
    joinedLabel: null,
  },
];

export function getMemberByUsername(username: string): Member | undefined {
  let decoded = username;
  try {
    decoded = decodeURIComponent(username);
  } catch {
    decoded = username;
  }

  const candidates = new Set(
    [decoded, decoded.replace(/\.+$/, "")]
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean),
  );
  if (candidates.size === 0) return undefined;

  return members.find((member) => {
    const usernameLower = member.username.toLowerCase();
    const usernameWithoutTrailingDots = usernameLower.replace(/\.+$/, "");
    const usernameWithoutEdgeDots = usernameLower.replace(/^\.+|\.+$/g, "");
    return (
      candidates.has(usernameLower) ||
      candidates.has(usernameWithoutTrailingDots) ||
      candidates.has(usernameWithoutEdgeDots) ||
      candidates.has(member.slug)
    );
  });
}

export function getMemberBySlug(slug: string): Member | undefined {
  return members.find((member) => member.slug === slug);
}

export function getMemberPageHref(member: Member): string {
  return `/members/${encodeURIComponent(member.username)}`;
}
