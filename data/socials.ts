export type SocialKey = "github" | "discord" | "linkedin" | "email" | "instagram";

export interface SocialLink {
  key: SocialKey;
  label: string;
  /**
   * Set a real destination here, or via the matching NEXT_PUBLIC_* variable.
   * Leave null to hide the link everywhere on the site.
   */
  href: string | null;
}

export const socials: SocialLink[] = [
  {
    key: "github",
    label: "GitHub",
    href: process.env.NEXT_PUBLIC_GITHUB_URL ?? null,
  },
  {
    key: "discord",
    label: "Discord",
    href: process.env.NEXT_PUBLIC_DISCORD_URL ?? null,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    href: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? null,
  },
  {
    key: "email",
    label: "Email",
    href: process.env.NEXT_PUBLIC_CONTACT_EMAIL
      ? `mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}`
      : null,
  },
  {
    key: "instagram",
    label: "Instagram",
    href: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? null,
  },
];

export function getConfiguredSocials(): Array<SocialLink & { href: string }> {
  return socials.filter((social): social is SocialLink & { href: string } =>
    Boolean(social.href && social.href.trim().length > 0),
  );
}
