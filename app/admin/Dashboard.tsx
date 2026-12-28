"use client";

import { useActionState, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, CalendarDays, Inbox, ChevronRight, ClipboardCheck, Eye, EyeOff, House, LogOut, Pencil, Plus, Search, Trophy, Users, X,
} from "lucide-react";
import { getMemberPageHref } from "@/data/members";
import type { SiteContent } from "@/lib/site";
import type { Member } from "@/data/members";
import type { Competition } from "@/data/competitions";
import type { TeamEvent } from "@/lib/team-events";
import { eventTypes, type CommunityEvent } from "@/lib/events";
import type { MembershipRequest } from "@/lib/accounts";
import { formatPlannedDate, formatPlannedTime } from "@/lib/utils";
import { RequestRow } from "./RequestRow";
import { publish, signIn, signOut } from "./actions";

export function Login({ setupMessage }: { setupMessage: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, action, pending] = useActionState(signIn, "");
  return (
    <section className="admin-login">
      <div>
        <h1>Team admin<span>.</span></h1>
        <p>Manage the roster, results, events and membership requests.</p>
        {!setupMessage ? (
          <form action={action}>
            <label htmlFor="admin-password">Admin password</label>
            <div className="password-field">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={pending}>
              {pending ? "Signing in…" : "Sign in"} <ArrowRight size={17} aria-hidden />
            </button>
            {process.env.NODE_ENV === "development" && (
              <details>
                <summary>Where do I find the password?</summary>
                <p>Open <code>.env.local</code> in the Blood-Moon project and copy the value after <code>ADMIN_PASSWORD=</code>.</p>
              </details>
            )}
          </form>
        ) : <p role="status">{setupMessage}</p>}
      </div>
    </section>
  );
}

const sections = ["Players", "Results", "Participation", "Events", "Requests", "Homepage"] as const;
const sectionIcons = {
  Players: Users, Results: Trophy, Participation: ClipboardCheck,
  Events: CalendarDays, Requests: Inbox, Homepage: House,
};
const heading = {
  Players: "Team roster", Results: "Competition results", Participation: "CTF participation",
  Events: "Community events", Requests: "Membership requests", Homepage: "Homepage",
};
const editLabel = { Players: "Add player", Results: "Add result", Events: "Add event", Homepage: "Edit text" };
type Section = typeof sections[number];
type Editor = { section: Section; player?: Member; result?: Competition; event?: TeamEvent; listing?: CommunityEvent };

interface DashboardProps {
  site: SiteContent;
  events: TeamEvent[];
}

export function Dashboard({ site, events, requests }: DashboardProps & { requests: MembershipRequest[] }) {
  const [section, setSection] = useState<Section>("Players");
  const [editing, setEditing] = useState<Editor | null>(null);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const { players, results } = site;
  const isRoster = section === "Players";
  const participation = section === "Participation";
  const searchLabel = participation ? "Search CTFs" : "Search " + section.toLowerCase();
  const search = query.trim().toLowerCase();
  const matches = (...values: (string | number | null)[]) => values.join(" ").toLowerCase().includes(search);
  const visiblePlayers = players.filter(p => matches(p.username, p.name, p.specialization, p.profileUrl));
  const visibleResults = results.filter(r => matches(r.name, r.year, r.url, "#" + r.rank));
  const visibleEvents = events.filter(event => matches(event.name, event.detail, event.url));
  const listings = site.events.filter(item => matches(item.name, item.type, item.url));
  const applications = requests.filter(item => matches(item.email, item.handle, item.status, item.interests));
  const counts = {
    Players: players.length, Results: results.length, Events: site.events.length,
    Requests: requests.filter(item => item.status === "pending").length,
    Homepage: null, Participation: null,
  };
  const empty = (section === "Events" && !listings.length) || (section === "Requests" && !applications.length)
    || (isRoster && !visiblePlayers.length) || (section === "Results" && !visibleResults.length)
    || (participation && !visibleEvents.length);

  function participationCount(slug: string) {
    const count = Object.values(site.participation).filter(event => event.players.includes(slug)).length;
    return count === 1 ? "1 CTF" : count + " CTFs";
  }

  function editEvent(event: TeamEvent) {
    open({ section: "Participation", event });
  }

  function open(editor: Editor) {
    setNotice("");
    setEditing(editor);
  }

  return (
    <section className="workspace">
      <header className="admin-bar">
        <h1>Team admin</h1>
        <form action={signOut}>
          <button><LogOut size={16} aria-hidden /> Sign out</button>
        </form>
      </header>
      <nav aria-label="Manage content">
        {sections.map(item => {
          const Icon = sectionIcons[item];
          const count = counts[item];
          return (
            <button key={item} aria-pressed={section === item} onClick={() => {
              setNotice("");
              setQuery("");
              setSection(item);
            }}>
              <Icon size={17} aria-hidden /> {item} {count !== null && <span>{count}</span>}
            </button>
          );
        })}
      </nav>
      <div className="admin-bar admin-tools">
        <h2>{heading[section]}</h2>
        {section !== "Homepage" && (
          <div className="admin-search">
            <Search size={17} aria-hidden />
            <input
              type="search"
              aria-label={searchLabel}
              placeholder={searchLabel}
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
          </div>
        )}
        {!participation && section !== "Requests" && <button className="primary" onClick={() => open({ section })}>
          {section === "Homepage" ? <Pencil size={16} /> : <Plus size={18} />}
          {editLabel[section]}
        </button>}
      </div>
      <p role="status">{notice}</p>
      <div className="admin-list" key={section}>
        {section === "Requests" && applications.map(request => <RequestRow key={request.id} request={request} />)}
        {section === "Events" && listings.map(listing => (
          <div className="admin-row" key={listing.id}>
            <a href={listing.url} target="_blank" rel="noreferrer" className="admin-name">
              {listing.name} <ArrowUpRight size={14} aria-hidden />
              <small>{listing.type} · {formatPlannedDate(listing.startsAt)} · <time className="whitespace-nowrap">{formatPlannedTime(listing.startsAt)}</time></small>
            </a>
            <button aria-label={"Edit " + listing.name} onClick={() => open({ section, listing })}>
              <Pencil size={14} aria-hidden /> Edit
            </button>
          </div>
        ))}
        {participation && visibleEvents.map((event, index) => {
          const assigned = site.participation[event.url];
          return (
            <div key={event.url}>
              {event.group !== visibleEvents[index - 1]?.group && <h3 className="event-group">{event.group}</h3>}
              <button className="event-row" onClick={() => editEvent(event)}>
                <span>
                  {event.name}
                  <small>{event.detail}</small>
                </span>
                <span className="event-count">
                  {assigned ? `${assigned.players.length} / ${players.length} players` : "Not set"}
                </span>
                <ChevronRight size={17} aria-hidden />
              </button>
            </div>
          );
        })}
        {isRoster && visiblePlayers.map(player => (
          <div key={player.slug} className="admin-row">
            <Link href={getMemberPageHref(player)} className="admin-name">
              {player.username}
              {player.name && <small>{player.name}</small>}
            </Link>
            <span>{player.specialization}</span>
            <a className="admin-profile" href={player.profileUrl} target="_blank" rel="noreferrer">
              CTFtime #{player.profileUrl.split("/").pop()} <ArrowUpRight size={14} />
            </a>
            <button
              className="participation-link"
              aria-label={`Edit participation for ${player.username}`}
              onClick={() => open({ section: "Participation", player })}
            >
              {participationCount(player.slug)}
            </button>
            <button aria-label={`Edit ${player.username}`} onClick={() => open({ section, player })}><Pencil size={14} aria-hidden /> Edit</button>
          </div>
        ))}
        {section === "Results" && visibleResults.map(result => (
          <div key={result.id} className="admin-row">
            <strong>#{result.rank}</strong>
            <a className="admin-name" href={result.url} target="_blank" rel="noreferrer">
              {result.name} <ArrowUpRight size={14} />
              <small>{result.year} · {result.points} pts · {result.ratingPoints} rating</small>
            </a>
            <button
              className="participation-link"
              aria-label={`Edit participation for ${result.name}`}
              onClick={() => editEvent(events.find(event => event.url === result.url)!)}
            >
              <Users size={16} aria-hidden /> {site.participation[result.url]?.players.length ?? 0}
            </button>
            <button aria-label={`Edit ${result.name}`} onClick={() => open({ section, result })}><Pencil size={14} aria-hidden /> Edit</button>
          </div>
        ))}
        {section === "Homepage" && (
          <div className="admin-copy">
            <h3>Tagline</h3><p>{site.tagline}</p>
            <h3>About the team</h3><p>{site.about}</p>
          </div>
        )}
        {empty && (
          <div className="admin-empty">
            {search ? (
              <>
                <p>No {participation ? "competitions" : section.toLowerCase()} match your search.</p>
                <button onClick={() => setQuery("")}>Clear search</button>
              </>
            ) : section === "Requests" ? <p>No membership requests yet.</p> : <p>No {participation ? "competitions" : section.toLowerCase()} published yet.</p>}
          </div>
        )}
      </div>
      {editing && <EditDialog editor={editing} site={site} events={events} close={(message = "") => {
        setEditing(null);
        if (message && editing.section !== "Participation") setQuery("");
        setNotice(message);
      }} />}
    </section>
  );
}

function EditDialog({ editor, site, events, close }: DashboardProps & {
  editor: Editor;
  close: (message?: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();
  const { section, player, result, event, listing } = editor;
  const participation = section === "Participation";
  const original = player?.slug ?? result?.id ?? event?.url ?? listing?.id;
  const [selected, setSelected] = useState(() => {
    if (!participation) return new Set<string>();
    if (event) return new Set(site.participation[event.url]?.players);
    return new Set(events.filter(item => site.participation[item.url]?.players.includes(player!.slug)).map(item => item.url));
  });
  const label = section === "Players" ? "player" : section === "Events" ? "event" : "result";
  const heading = participation ? "CTF participation" : section === "Homepage" ? "Edit homepage" : (original ? "Edit " : "Add ") + label;

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (removing) data.set("remove", "yes");
    startSaving(async () => {
      try {
        const issue = await publish(data);
        if (issue) setError(issue);
        else {
          const message = participation ? "Participation saved." : removing ? "Removed from the site." : "Changes published.";
          startSaving(() => close(message));
        }
      } catch {
        setError("Could not confirm the save. Reload to check the latest version.");
      }
    });
  }

  return (
    <dialog ref={dialog} aria-labelledby="editor-heading" onCancel={event => {
      event.preventDefault();
      if (!saving) close();
    }}>
      <form onSubmit={submit}>
        <input type="hidden" name="revision" value={site.revision} />
        <input type="hidden" name="section" value={section} />
        <input type="hidden" name="original" value={original ?? ""} />
        <div className="admin-bar">
          <h2 id="editor-heading">{removing ? "Remove " + label + "?" : heading}</h2>
          <button type="button" aria-label="Close" disabled={saving} onClick={() => close()}><X size={20} /></button>
        </div>
        {removing && (
          <p>
            This will remove {player?.username ?? result?.name ?? listing?.name} from the public site.
            {player && " Their participation and points will also be removed."}
            {result && site.participation[result.url] && !site.participation[result.url].startsAt &&
              " This will also remove the participant list for this result."}
          </p>
        )}
        {participation && <input type="hidden" name="mode" value={event ? "event" : "player"} />}
        <fieldset hidden={removing} disabled={removing || saving}>
          {participation && (
            <ParticipationChecklist
              title={event?.name ?? player!.username}
              choices={event
                ? site.players.map(item => ({ id: item.slug, label: item.username, detail: item.name, points: site.participation[event.url]?.points?.[item.slug] }))
                : events.map(item => ({ id: item.url, label: item.name, detail: item.detail, points: site.participation[item.url]?.points?.[player!.slug] }))}
              subject={event ? "players" : "CTFs"}
              selected={selected}
              setSelected={setSelected}
            />
          )}
          {section === "Players" && <>
            <label>Username<input name="username" defaultValue={player?.username} required maxLength={32} /></label>
            <label>CTFtime profile URL<input type="url" name="profileUrl" defaultValue={player?.profileUrl} placeholder="https://ctftime.org/user/…" required /></label>
            <label>TryHackMe profile URL (optional)
              <input type="url" name="tryhackme" defaultValue={player?.tryhackme ?? ""} placeholder="https://tryhackme.com/p/username" maxLength={512} />
            </label>
            <label>LinkedIn profile URL (optional)
              <input type="url" name="linkedin" defaultValue={player?.linkedin ?? ""} placeholder="https://www.linkedin.com/in/username" maxLength={512} />
            </label>
            <label>Display name (optional)<input name="name" defaultValue={player?.name ?? ""} maxLength={60} /></label>
            <label>Specialty (optional)<input name="specialization" defaultValue={player?.specialization ?? ""} maxLength={60} /></label>
            <label>Bio (optional)<textarea name="bio" defaultValue={player?.bio ?? ""} maxLength={500} rows={4} /></label>
          </>}
          {section === "Events" && <>
            <label>Event name<input name="name" defaultValue={listing?.name} maxLength={100} required /></label>
            <label>Event type
              <select name="type" defaultValue={listing?.type} required>
                {eventTypes.map(type => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label>Start date and time (IST)
              <input type="datetime-local" name="startsAt" defaultValue={listing?.startsAt.slice(0, 16)} required />
            </label>
            <label>Redirect URL<input type="url" name="url" defaultValue={listing?.url} placeholder="https://" maxLength={2048} required /></label>
            <label>Description<textarea name="description" defaultValue={listing?.description} maxLength={2000} rows={4} required /></label>
          </>}
          {section === "Results" && <>
            <label>Competition<input name="name" defaultValue={result?.name} required maxLength={100} /></label>
            <label>CTFtime event URL<input type="url" name="url" defaultValue={result?.url} placeholder="https://ctftime.org/event/…" required /></label>
            <div className="admin-scores">
              <label>Year<input type="number" name="year" min={2000} defaultValue={result?.year ?? new Date().getFullYear()} required /></label>
              <label>Placement<input type="number" name="rank" min={1} defaultValue={result?.rank} required /></label>
              <label>CTF points<input type="number" name="points" min={0} step="0.001" defaultValue={result?.points} required /></label>
              <label>Rating points<input type="number" name="ratingPoints" min={0} step="0.001" defaultValue={result?.ratingPoints} required /></label>
            </div>
          </>}
          {section === "Homepage" && <>
            <label>Tagline<input name="tagline" defaultValue={site.tagline} maxLength={90} required /></label>
            <label>About the team<textarea name="about" defaultValue={site.about} maxLength={600} rows={7} required /></label>
          </>}
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <div className="admin-actions">
          {original && !participation && !removing && <button type="button" className="danger" disabled={saving} onClick={() => {
            setError("");
            setRemoving(true);
          }}>Remove</button>}
          <button type="button" disabled={saving} onClick={() => removing ? setRemoving(false) : close()}>Cancel</button>
          <button type="submit" disabled={saving} className="primary">
            {saving ? "Saving…" : removing ? "Confirm removal" : participation ? "Save participation" : "Publish"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

interface ChecklistProps {
  title: string;
  subject: "players" | "CTFs";
  choices: { id: string; label: string; detail: string | null; points?: number }[];
  selected: Set<string>;
  setSelected: (selection: Set<string>) => void;
}

function ParticipationChecklist({ title, subject, choices, selected, setSelected }: ChecklistProps) {
  const allSelected = selected.size === choices.length;
  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  return (
    <div className="participation-editor">
      <h3>{title}</h3>
      <p className="participation-note">Selections and points appear on public player profiles. Leave points blank for pending scores.</p>
      {choices.length ? (
        <>
          <div className="admin-bar">
            <span role="status">{selected.size} of {choices.length} {subject} selected</span>
            <button type="button" onClick={() => setSelected(new Set(allSelected ? [] : choices.map(item => item.id)))}>
              {allSelected ? "Clear all" : "Select all"}
            </button>
          </div>
          <div className="participation-choices">
            {choices.map(item => (
              <div key={item.id} className="participation-choice">
                <label>
                  <input
                    type="checkbox"
                    name="selection"
                    value={item.id}
                    checked={selected.has(item.id)}
                    onChange={() => toggle(item.id)}
                  />
                  <span>{item.label}{item.detail && <small>{item.detail}</small>}</span>
                </label>
                <input
                  type="number"
                  className="individual-score"
                  disabled={!selected.has(item.id)}
                  aria-label={"Points for " + item.label}
                  name={"points:" + item.id}
                  defaultValue={item.points ?? ""}
                  placeholder="Points"
                  inputMode="decimal"
                  min={0}
                  max="9999999999.999"
                  step="0.001"
                />
              </div>
            ))}
          </div>
        </>
      ) : <p>No {subject} available yet.</p>}
    </div>
  );
}
