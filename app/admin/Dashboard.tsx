"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight, CalendarDays, Inbox, ChevronRight, ClipboardCheck, House, LogOut, Pencil, Plus, Search, Trophy, UserRound, Users, X,
} from "lucide-react";
import { getMemberPageHref } from "@/data/members";
import type { SiteContent } from "@/lib/site";
import type { Member } from "@/data/members";
import type { Competition } from "@/data/competitions";
import type { TeamEvent } from "@/lib/team-events";
import { eventTypes, type CommunityEvent } from "@/lib/events";
import type { MembershipRequest, PlayerAccount } from "@/lib/accounts";
import { formatPlannedDate, formatPlannedTime } from "@/lib/utils";
import { RequestRow } from "./RequestRow";
import { PlayerFields } from "@/components/PlayerFields";
import { AdminPasswordForm } from "./AdminPasswordForm";
import { editPlayerUsername, publish, signOut } from "./actions";

export function Login({ setupMessage }: { setupMessage: string }) {
  return (
    <section className="admin-login">
      <div>
        <h1>Team admin<span>.</span></h1>
        <p>Manage members, player accounts, requests, results and events.</p>
        {!setupMessage ? (
          <>
            <AdminPasswordForm />
            {process.env.NODE_ENV === "development" && (
              <details>
                <summary>Where do I find the password?</summary>
                <p>Open <code>.env.local</code> in the Blood-Moon project and copy the value after <code>ADMIN_PASSWORD=</code>.</p>
              </details>
            )}
          </>
        ) : <p role="status">{setupMessage}</p>}
      </div>
    </section>
  );
}

const sections = ["Members", "Players", "Requests", "Results", "Participation", "Events", "Homepage"] as const;
const sectionIcons = {
  Members: Users, Players: UserRound, Results: Trophy, Participation: ClipboardCheck,
  Events: CalendarDays, Requests: Inbox, Homepage: House,
};
const heading = {
  Members: "Team members", Players: "Player accounts", Results: "Competition results", Participation: "CTF participation",
  Events: "Community events", Requests: "Membership requests", Homepage: "Homepage",
};
const editLabel = { Members: "Add member", Results: "Add result", Events: "Add event", Homepage: "Edit text" };
type Section = typeof sections[number];
type Editor = { section: Section; account?: PlayerAccount; player?: Member; hasRequest?: boolean; motivation?: string; result?: Competition; event?: TeamEvent; listing?: CommunityEvent };

interface DashboardProps {
  site: SiteContent;
  events: TeamEvent[];
}

export function Dashboard({ site, events, requests, accounts, motivations }: DashboardProps & {
  requests: MembershipRequest[];
  accounts: PlayerAccount[];
  motivations: Map<string, string>;
}) {
  const [section, setSection] = useState<Section>("Members");
  const [editing, setEditing] = useState<Editor | null>(null);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const { players: members, results } = site;
  const isRoster = section === "Members";
  const participation = section === "Participation";
  const searchLabel = participation ? "Search CTFs" : "Search " + section.toLowerCase();
  const search = query.trim().toLowerCase();
  const matches = (...values: (string | number | null)[]) => values.join(" ").toLowerCase().includes(search);
  const visibleAccounts = accounts.filter(p => matches(p.username, p.email, p.status ?? "No request"));
  const approved = requests.filter(request => request.status === "approved");
  const visibleMembers = members.map(member => {
    const linked = approved.find(request => request.memberSlug
      ? request.memberSlug === member.slug : request.profile?.profileUrl === member.profileUrl);
    return { member, linked };
  }).filter(({ member, linked }) => matches(member.username, member.name, member.specialization, member.profileUrl, linked?.email ?? null));
  const visibleResults = results.filter(r => matches(r.name, r.year, r.url, "#" + r.rank));
  const visibleEvents = events.filter(event => matches(event.name, event.detail, event.url));
  const listings = site.events.filter(item => matches(item.name, item.type, item.url));
  const applications = requests.filter(item => matches(item.email, item.handle, item.status, item.interests));
  const counts = {
    Members: members.length, Players: accounts.length, Results: results.length, Events: site.events.length,
    Requests: requests.filter(item => item.status === "pending").length,
    Homepage: null, Participation: null,
  };
  const empty = (section === "Events" && !listings.length) || (section === "Requests" && !applications.length)
    || (isRoster && !visibleMembers.length) || (section === "Results" && !visibleResults.length)
    || (section === "Players" && !visibleAccounts.length)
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
        {!participation && section !== "Requests" && section !== "Players" && <button className="primary" onClick={() => open({ section })}>
          {section === "Homepage" ? <Pencil size={16} /> : <Plus size={18} />}
          {editLabel[section]}
        </button>}
      </div>
      <p role="status">{notice}</p>
      <div className="admin-list" key={section}>
        {section === "Players" && visibleAccounts.map(account => (
          <div key={account.id} className="admin-row player-account-row">
            <div className="admin-name">
              {account.username ?? "Username not set"}
              <small>{account.email}</small>
            </div>
            {account.status === "pending" ? (
              <button className="review-link" onClick={() => {
                setNotice("");
                setQuery(account.email);
                setSection("Requests");
              }}>Review request <ChevronRight size={15} aria-hidden /></button>
            ) : <small>{account.status === "declined" ? "Request declined" : "No request"}</small>}
            <button aria-label={"Edit username for " + account.email} onClick={() => open({ section, account })}>
              <Pencil size={14} aria-hidden /> Edit
            </button>
          </div>
        ))}
        {section === "Requests" && applications.map(request => <RequestRow key={request.id} request={request} />)}
        {section === "Events" && listings.map(listing => (
          <div className="admin-row" key={listing.id}>
            <a href={listing.url} target="_blank" rel="noreferrer" className="admin-name">
              {listing.name} <ArrowUpRight size={14} aria-hidden />
              <small>
                {listing.type} · {formatPlannedDate(listing.startsAt)} · <time className="whitespace-nowrap">{formatPlannedTime(listing.startsAt)}</time>
                {listing.ended && " · Ended"}
              </small>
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
                  {assigned ? `${assigned.players.length} / ${members.length} members` : "Not set"}
                </span>
                <ChevronRight size={17} aria-hidden />
              </button>
            </div>
          );
        })}
        {isRoster && visibleMembers.map(({ member: player, linked }) => (
          <div key={player.slug} className="admin-row">
            <Link href={getMemberPageHref(player)} className="admin-name">
              {player.username}
              {player.name && <small>{player.name}</small>}
              {linked && <small>{linked.email}</small>}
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
            <button aria-label={`Edit ${player.username}`} onClick={() => open({
              section, player, hasRequest: !!linked, motivation: linked?.motivation ?? motivations.get(player.slug),
            })}><Pencil size={14} aria-hidden /> Edit</button>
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
            ) : section === "Players" ? <p>No player accounts yet.</p>
              : section === "Requests" ? <p>No membership requests yet.</p> : <p>No {participation ? "competitions" : section.toLowerCase()} published yet.</p>}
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
  const { section, account, player, result, event, listing } = editor;
  const participation = section === "Participation";
  const original = account?.id ?? player?.slug ?? result?.id ?? event?.url ?? listing?.id;
  const [selected, setSelected] = useState(() => {
    if (!participation) return new Set<string>();
    if (event) return new Set(site.participation[event.url]?.players);
    return new Set(events.filter(item => site.participation[item.url]?.players.includes(player!.slug)).map(item => item.url));
  });
  const label = account ? "player username" : section === "Members" ? "member" : section === "Events" ? "event" : "result";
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
        const issue = account ? await editPlayerUsername(data) : await publish(data);
        if (issue) setError(issue);
        else {
          const message = account ? "Username saved." : participation ? "Participation saved." : removing ? "Removed from the site." : "Changes published.";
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
            {player && " This also removes participation, points and any linked approved request. The account returns to Players."}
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
              subject={event ? "members" : "CTFs"}
              selected={selected}
              setSelected={setSelected}
            />
          )}
          {account && <>
            <p>{account.email}</p>
            <input type="hidden" name="previous" value={account.username ?? ""} />
            <label>Player username<input name="username" required maxLength={32} defaultValue={account.username ?? ""} /></label>
          </>}
          {section === "Members" && (
            <PlayerFields player={player} motivation={editor.motivation} motivationRequired={editor.hasRequest ?? false} />
          )}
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
            <label className="event-ended">
              <input type="checkbox" name="ended" defaultChecked={listing?.ended} />
              Mark as ended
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
          {original && !account && !participation && !removing && <button type="button" className="danger" disabled={saving} onClick={() => {
            setError("");
            setRemoving(true);
          }}>Remove</button>}
          <button type="button" disabled={saving} onClick={() => removing ? setRemoving(false) : close()}>Cancel</button>
          <button type="submit" disabled={saving} className="primary">
            {saving ? "Saving…" : account ? "Save username" : removing ? "Confirm removal" : participation ? "Save participation" : "Publish"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

interface ChecklistProps {
  title: string;
  subject: "members" | "CTFs";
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
      <p className="participation-note">Selections and points appear on public member profiles. Leave points blank for pending scores.</p>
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
