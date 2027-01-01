import { useState } from "react";
import type { Member } from "@/data/members";
import { WRITEUP_CATEGORIES } from "@/data/writeups";
import { memberCategories } from "@/lib/player-profile";
import "./membership-fields.css";

const links = [
  ["profileUrl", "CTFtime profile", "https://ctftime.org/user/123"],
  ["tryhackme", "TryHackMe profile", "https://tryhackme.com/p/username"],
  ["linkedin", "LinkedIn profile", "https://www.linkedin.com/in/username"],
  ["github", "GitHub profile", "https://github.com/username"],
  ["website", "Personal website", "https://example.com"],
] as const;

export function PlayerFields({ player, username, motivation, motivationRequired = true, pending }: {
  player?: Member;
  username?: string;
  motivation?: string;
  motivationRequired?: boolean;
  pending?: boolean;
}) {
  const initialCategories = memberCategories(player?.specialization);
  const [selected, setSelected] = useState(initialCategories);

  return (
    <div className="membership-fields">
      <div className="membership-columns">
        <section>
          <h3>Member profile</h3>
          <label>CTFtime username
            <input name="username" autoComplete="nickname" defaultValue={player?.username ?? username} required maxLength={32} />
          </label>
          <label>Display name (optional)
            <input name="name" defaultValue={player?.name ?? ""} maxLength={60} />
          </label>
          <fieldset className="ctf-categories" disabled={pending}>
            <legend>CTF categories <span>Choose one or more</span></legend>
            <div>
              {WRITEUP_CATEGORIES.map((category, index) => (
                <label key={category}>
                  <input
                    type="checkbox"
                    name="interests"
                    value={category}
                    checked={selected.includes(category)}
                    required={index === 0 && !selected.length && (!player || initialCategories.length > 0)}
                    onChange={({ target: { checked } }) => setSelected(current => checked
                      ? [...current, category]
                      : current.filter(item => item !== category))}
                  />
                  {category}
                </label>
              ))}
            </div>
          </fieldset>
          <label>Public bio (optional)
            <textarea name="bio" defaultValue={player?.bio ?? ""} maxLength={500} rows={4} />
          </label>
        </section>
        <section>
          <h3>Profile links</h3>
          {links.map(([key, label, placeholder]) => (
            <label key={key}>{label} URL{key !== "profileUrl" && " (optional)"}
              <input type="url" name={key} defaultValue={player?.[key] ?? ""} placeholder={placeholder}
                required={key === "profileUrl"} maxLength={512} autoCapitalize="none" spellCheck={false} />
            </label>
          ))}
        </section>
      </div>
      <label>Why do you want to join Blood Moon? (private)
        <textarea name="motivation" defaultValue={motivation} rows={3} maxLength={1000} required={motivationRequired} />
      </label>
    </div>
  );
}
