import type { Member } from "@/data/members";

export function PlayerIdentity({ player, username }: { player?: Member; username?: string }) {
  return (
    <>
      <label>CTFtime username
        <input name="username" autoComplete="nickname" defaultValue={player?.username ?? username} required maxLength={32} />
      </label>
      <label>Display name (optional)
        <input name="name" defaultValue={player?.name ?? ""} maxLength={60} />
      </label>
    </>
  );
}

export function PlayerBio({ player }: { player?: Member }) {
  return <label>Public bio (optional)<textarea name="bio" defaultValue={player?.bio ?? ""} maxLength={500} rows={4} /></label>;
}

const links = [
  ["profileUrl", "CTFtime profile", "https://ctftime.org/user/123"],
  ["tryhackme", "TryHackMe profile", "https://tryhackme.com/p/username"],
  ["linkedin", "LinkedIn profile", "https://www.linkedin.com/in/username"],
  ["github", "GitHub profile", "https://github.com/username"],
  ["website", "Personal website", "https://example.com"],
] as const;

export function PlayerLinkFields({ player }: { player?: Member }) {
  return links.map(([key, label, placeholder]) => (
    <label key={key}>{label} URL{key !== "profileUrl" && " (optional)"}
      <input type="url" name={key} defaultValue={player?.[key] ?? ""} placeholder={placeholder}
        required={key === "profileUrl"} maxLength={512} autoCapitalize="none" spellCheck={false} />
    </label>
  ));
}
