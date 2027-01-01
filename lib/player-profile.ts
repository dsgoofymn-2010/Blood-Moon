import { getMemberByUsername, type Member } from "@/data/members";
import { WRITEUP_CATEGORIES } from "@/data/writeups";

function field(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

export function usernameError(username: string) {
  if (!/[a-z0-9]/i.test(username) || !/^[\w.-]{1,32}$/.test(username)) {
    return "Use up to 32 letters, digits, dots, underscores or hyphens, including a letter or digit.";
  }
}

export function memberCategories(specialization?: string | null) {
  const choices = specialization?.split(",").map(category => category.trim());
  return WRITEUP_CATEGORIES.filter(category => choices?.includes(category));
}

export function readCategories(form: FormData, required = true) {
  const choices = new Set(form.getAll("interests"));
  const categories = WRITEUP_CATEGORIES.filter(category => choices.has(category));
  if (categories.length !== choices.size || (required && !categories.length)) {
    return "Choose at least one listed CTF category.";
  }
  return categories;
}

export function readMotivation(form: FormData, required = true) {
  const motivation = field(form, "motivation");
  if ((required && !motivation) || motivation.length > 1000) {
    return "Tell us why you want to join in up to 1,000 characters.";
  }
  return { motivation };
}

export function readProfile(form: FormData): (Member & { specialization: string }) | string;
export function readProfile(form: FormData, current: Member | undefined): Member | string;
export function readProfile(form: FormData, current?: Member): Member | string {
  const currentCategories = memberCategories(current?.specialization);
  const categories = readCategories(form, !current || currentCategories.length > 0);
  if (typeof categories === "string") return categories;
  // Keep older free-text specialties when an edit leaves the recognized categories alone.
  const specialization = current && categories.join(", ") === currentCategories.join(", ")
    ? current.specialization
    : categories.join(", ");
  const username = field(form, "username");
  const slug = username.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const profileUrl = field(form, "profileUrl").replace(/\/$/, "");
  const name = field(form, "name");
  const bio = field(form, "bio");
  const linkedin = field(form, "linkedin").split(/[?#]/)[0].replace(/\/$/, "");
  const tryhackme = field(form, "tryhackme").split(/[?#]/)[0].replace(/\/$/, "");
  const github = field(form, "github").split(/[?#]/)[0].replace(/\/$/, "");
  const website = field(form, "website");
  if ([profileUrl, linkedin, tryhackme, github, website].some(url => url.length > 512)) {
    return "Keep each profile link within 512 characters.";
  }
  if (github && !/^https:\/\/(?:www\.)?github\.com\/[a-z0-9][a-z0-9-]{0,38}$/i.test(github)) {
    return "Enter a GitHub profile like https://github.com/username.";
  }
  if (website) {
    const url = URL.parse(website);
    if (!url || url.protocol !== "https:" || url.username || url.password) {
      return "Enter an HTTPS website URL without embedded credentials.";
    }
  }
  if (linkedin && !/^https:\/\/(?:(?:www|[a-z]{2})\.)?linkedin\.com\/in\/[a-z0-9_%.-]+$/i.test(linkedin)) {
    return "Enter a LinkedIn profile like https://www.linkedin.com/in/username.";
  }
  if (tryhackme && !/^https:\/\/(?:www\.)?tryhackme\.com\/(?:r\/)?p\/[a-z0-9_.-]+$/i.test(tryhackme)) {
    return "Enter a TryHackMe profile like https://tryhackme.com/p/username.";
  }

  const error = usernameError(username);
  if (error) return error;
  if (!/^https:\/\/ctftime\.org\/user\/[1-9]\d{0,11}$/.test(profileUrl)) {
    return "Enter a profile like https://ctftime.org/user/123.";
  }
  if (name.length > 60 || bio.length > 500) {
    return "Use up to 60 characters for names and 500 for bios.";
  }
  return {
    github: github || null, website: website || null, joinedLabel: null,
    username, slug, profileUrl,
    linkedin: linkedin || null,
    tryhackme: tryhackme || null,
    name: name || null,
    specialization,
    bio: bio || null,
  };
}

export function profileConflict(player: Member, others: Member[]) {
  if (getMemberByUsername(player.username, others) || getMemberByUsername(player.slug, others) ||
      others.some(other => other.profileUrl === player.profileUrl || getMemberByUsername(other.username, [player]))) {
    return "This handle or CTFtime profile is already on the team.";
  }
}
