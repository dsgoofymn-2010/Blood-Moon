"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMemberBySlug, type Member } from "@/data/members";
import { endSession, isAdmin, startSession } from "@/lib/admin";
import { sql, statement } from "@/lib/storage";
import { setPlayerUsername } from "@/lib/accounts";
import { profileConflict, readMotivation, readProfile } from "@/lib/player-profile";
import { eventTypes } from "@/lib/events";
import { safeExternalUrl } from "@/lib/utils";
import { updateParticipation } from "./participation";
import { getSite, saveSite, type SiteContent } from "@/lib/site";

export async function signIn(_: string, form: FormData) {
  const error = await startSession(String(form.get("password") ?? ""));
  if (error) return error;
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin");
}

function field(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

export async function editPlayerUsername(form: FormData) {
  if (!(await isAdmin())) return "Session expired. Reload to sign in again.";
  const error = await setPlayerUsername(field(form, "original"), form);
  if (!error) revalidatePath("/", "layout");
  return error;
}

function updateMember(site: SiteContent, form: FormData) {
  const { players, participation } = site;
  const original = field(form, "original");
  const current = getMemberBySlug(original, players);
  if (original && !current) return "This member no longer exists.";
  if (form.get("remove")) {
    if (!current) return "Select a member to remove.";
    players.splice(players.indexOf(current), 1);
    for (const event of Object.values(participation)) {
      event.players = event.players.filter(slug => slug !== original);
      if (event.points) delete event.points[original];
    }
    return null;
  }

  const profile = readProfile(form, current);
  if (typeof profile === "string") return profile;
  const conflict = profileConflict(profile, players.filter(player => player !== current));
  if (conflict) return conflict;
  const player: Member = { ...profile, joinedLabel: current?.joinedLabel ?? null };
  const { slug } = player;
  if (current) {
    players[players.indexOf(current)] = player;
    if (slug !== original) {
      for (const event of Object.values(participation)) {
        event.players = event.players.map(id => id === original ? slug : id);
        if (event.points && Object.hasOwn(event.points, original)) {
          event.points[slug] = event.points[original];
          delete event.points[original];
        }
      }
    }
  } else players.push(player);
  return player;
}

async function membershipEdit(original: Member | undefined, player: Member | null, form: FormData) {
  // Before member_slug was stored, the submitted CTFtime profile identified the roster entry.
  const approved = original ? await sql`
    SELECT id, member_slug, profile FROM membership_requests
    WHERE status = 'approved' AND (member_slug = ${original.slug} OR member_slug IS NULL)
  ` : [];
  const request = approved.find(row => row.member_slug === original?.slug) ??
    approved.find(row => !row.member_slug && row.profile && JSON.parse(String(row.profile)).profileUrl === original?.profileUrl);
  const reason = player ? readMotivation(form, !!request) : { motivation: "" };
  if (typeof reason === "string") return reason;
  const { motivation } = reason;

  if (request) {
    const id = String(request.id);
    return player ? statement`
      UPDATE membership_requests SET member_slug = ${player.slug}, handle = ${player.username},
        interests = ${player.specialization ?? ""}, profile = ${JSON.stringify(player)}, motivation = ${motivation}
      WHERE id = ${id} AND status = 'approved' RETURNING id
    ` : statement`DELETE FROM membership_requests WHERE id = ${id} AND status = 'approved' RETURNING id`;
  }

  const [existing] = original ? await sql`SELECT slug FROM member_motivations WHERE slug = ${original.slug}` : [];
  if (existing) {
    const slug = String(existing.slug);
    return player && motivation ? statement`
      UPDATE member_motivations SET slug = ${player.slug}, motivation = ${motivation} WHERE slug = ${slug} RETURNING slug
    ` : statement`DELETE FROM member_motivations WHERE slug = ${slug} RETURNING slug`;
  }
  if (player && motivation) {
    return statement`INSERT INTO member_motivations (slug, motivation) VALUES (${player.slug}, ${motivation}) RETURNING slug`;
  }
}

function updateResult(site: SiteContent, form: FormData) {
  const { results, participation } = site;
  const original = field(form, "original");
  const current = results.find(event => event.id === original);
  if (original && !current) return "This result no longer exists.";
  if (form.get("remove")) {
    if (!current) return "Select a result to remove.";
    results.splice(results.indexOf(current), 1);
    if (!participation[current.url]?.startsAt) delete participation[current.url];
    return;
  }

  const name = field(form, "name");
  const url = field(form, "url").replace(/\/$/, "");
  const year = Number(field(form, "year"));
  const rank = Number(field(form, "rank"));
  const points = field(form, "points");
  const rating = field(form, "ratingPoints");
  if (!name || name.length > 100 || !/^https:\/\/ctftime\.org\/event\/[1-9]\d{0,11}$/.test(url)) {
    return "Enter a competition name and a link like https://ctftime.org/event/123.";
  }
  if (!Number.isInteger(year) || year < 2000 || year > new Date().getFullYear() ||
      !Number.isInteger(rank) || rank < 1 || rank > 9999999) return "Check the year and placement.";
  if (![points, rating].every(value => /^\d{1,10}(\.\d{1,3})?$/.test(value))) {
    return "Scores must be positive or zero, with up to three decimal places.";
  }
  if (results.some(event => event !== current && event.url === url)) return "This event already has a result.";
  const result = {
    id: current?.id ?? crypto.randomUUID(),
    name, url, year, rank, points: Number(points), ratingPoints: Number(rating),
  };
  if (current) {
    if (current.url !== url && participation[current.url]) {
      if (participation[url]) return "Both events have participation records. Check the CTFtime URL.";
      participation[url] = participation[current.url];
      delete participation[current.url];
    }
    results[results.indexOf(current)] = result;
  } else results.unshift(result);
  if (participation[url]) participation[url].name = name;
}

export async function reviewRequest(_: string, form: FormData) {
  if (!(await isAdmin())) return "Session expired. Reload to sign in again.";
  const decision = form.get("decision");
  if (decision !== "approved" && decision !== "declined") return "Choose a decision.";
  const id = field(form, "id");
  const stale = "This request has already changed. Reload to see its status.";
  if (decision === "approved") {
    // A new submission gets a fresh ID. Only publish the server-validated snapshot the admin reviewed.
    const [request] = await sql`
      SELECT profile FROM membership_requests WHERE id = ${id} AND status = 'pending'
    `;
    if (!request) return stale;
    if (!request.profile) return "The applicant must complete their public profile before approval.";
    const player: Member = JSON.parse(String(request.profile));
    const site = await getSite();
    const conflict = profileConflict(player, site.players);
    if (conflict) return conflict + " Check Members before deciding this request.";
    site.players.push(player);
    const approve = statement`
      UPDATE membership_requests SET status = 'approved', member_slug = ${player.slug}
      WHERE id = ${id} AND status = 'pending' AND profile IS NOT NULL RETURNING id
    `;
    if (!await saveSite(site, approve)) return "The roster or request changed. Reload before approving.";
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
  } else {
    const [updated] = await sql`
      UPDATE membership_requests SET status = 'declined'
      WHERE id = ${id} AND status = 'pending' RETURNING id
    `;
    if (!updated) return stale;
  }
  revalidatePath("/admin");
  revalidatePath("/account");
  return "";
}

function updateEvent({ events }: SiteContent, form: FormData) {
  const id = field(form, "original");
  const index = events.findIndex(event => event.id === id);
  if (id && index < 0) return "This event no longer exists.";
  if (form.get("remove")) {
    if (index < 0) return "Select an event to remove.";
    events.splice(index, 1);
    return;
  }
  const name = field(form, "name");
  const description = field(form, "description");
  const type = eventTypes.find(value => value === form.get("type"));
  const url = safeExternalUrl(field(form, "url"));
  const time = field(form, "startsAt");
  if (!type || !name || name.length > 100 || !description || description.length > 2000) {
    return "Choose a type and enter a name (up to 100 characters) and description (up to 2,000).";
  }
  if (!url || url.length > 2048 || new URL(url).username || new URL(url).password) {
    return "Enter a valid HTTP or HTTPS event link without credentials.";
  }
  const date = new Date(time + ":00Z");
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(time) || !Number.isFinite(date.valueOf()) ||
      date.toISOString().slice(0, 16) !== time) return "Enter a valid event date and time in IST.";

  const event = {
    id: id || crypto.randomUUID(), name, type, description, url,
    startsAt: time + ":00+05:30", ended: form.has("ended"),
  };
  if (index < 0) events.push(event);
  else events[index] = event;
  events.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function publish(form: FormData) {
  if (!(await isAdmin())) return "Session expired. Reload to sign in again.";
  const site = await getSite();
  const conflict = "The site changed while you were editing. Reload to get the latest version.";
  if (field(form, "revision") !== String(site.revision)) return conflict;
  const section = field(form, "section");
  let error;
  let membershipChange;
  if (section === "Members") {
    const original = getMemberBySlug(field(form, "original"), site.players);
    const player = updateMember(site, form);
    if (typeof player === "string") return player;
    const change = await membershipEdit(original, player, form);
    if (typeof change === "string") return change;
    membershipChange = change;
  } else if (section === "Events") {
    error = updateEvent(site, form);
  } else if (section === "Results") {
    error = updateResult(site, form);
    site.updated = new Date().toISOString().slice(0, 10);
  } else if (section === "Participation") {
    error = await updateParticipation(site, form);
  } else if (section === "Homepage") {
    site.tagline = field(form, "tagline");
    site.about = field(form, "about");
    if (!site.tagline || site.tagline.length > 90 || !site.about || site.about.length > 600) {
      return "Enter a tagline of up to 90 characters and an introduction of up to 600.";
    }
  } else return "Choose a section.";
  if (error) return error;
  if (!(await saveSite(site, membershipChange))) return conflict;
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  return null;
}
