import { getMemberByUsername, type Member } from "@/data/members";

function field(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

export function usernameError(username: string) {
  if (!/[a-z0-9]/i.test(username) || !/^[\w.-]{1,32}$/.test(username)) {
    return "Use up to 32 letters, digits, dots, underscores or hyphens, including a letter or digit.";
  }
}

export function readProfile(form: FormData, categories?: string): Member | string {
  const username = field(form, "username");
  const slug = username.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const profileUrl = field(form, "profileUrl").replace(/\/$/, "");
  const name = field(form, "name");
  const specialization = categories ?? field(form, "specialization");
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
  if (name.length > 60 || specialization.length > 160 || bio.length > 500) {
    return "Use up to 60 characters for names, 160 for specialties and 500 for bios.";
  }
  return {
    github: github || null, website: website || null, joinedLabel: null,
    username, slug, profileUrl,
    linkedin: linkedin || null,
    tryhackme: tryhackme || null,
    name: name || null,
    specialization: specialization || null,
    bio: bio || null,
  };
}

export function profileConflict(player: Member, others: Member[]) {
  if (getMemberByUsername(player.username, others) || getMemberByUsername(player.slug, others) ||
      others.some(other => other.profileUrl === player.profileUrl || getMemberByUsername(other.username, [player]))) {
    return "This handle or CTFtime profile is already on the team.";
  }
}
