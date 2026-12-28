"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMemberBySlug, getMemberByUsername, type Member } from "@/data/members";
import { endSession, isAdmin, startSession } from "@/lib/admin";
import { sql } from "@/lib/storage";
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

function updatePlayer(site: SiteContent, form: FormData) {
  const { players, participation } = site;
  const original = field(form, "original");
  const current = getMemberBySlug(original, players);
  if (original && !current) return "This player no longer exists.";
  if (form.get("remove")) {
    if (!current) return "Select a player to remove.";
    players.splice(players.indexOf(current), 1);
    for (const event of Object.values(participation)) {
      event.players = event.players.filter(slug => slug !== original);
      if (event.points) delete event.points[original];
    }
    return;
  }

  const username = field(form, "username");
  const slug = username.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const profileUrl = field(form, "profileUrl").replace(/\/$/, "");
  const name = field(form, "name");
  const specialization = field(form, "specialization");
  const bio = field(form, "bio");
  const linkedin = field(form, "linkedin").split(/[?#]/)[0].replace(/\/$/, "");
  const tryhackme = field(form, "tryhackme").split(/[?#]/)[0].replace(/\/$/, "");
  if (linkedin && !/^https:\/\/(?:(?:www|[a-z]{2})\.)?linkedin\.com\/in\/[a-z0-9_%.-]+$/i.test(linkedin)) {
    return "Enter a LinkedIn profile like https://www.linkedin.com/in/username.";
  }
  if (tryhackme && !/^https:\/\/(?:www\.)?tryhackme\.com\/(?:r\/)?p\/[a-z0-9_.-]+$/i.test(tryhackme)) {
    return "Enter a TryHackMe profile like https://tryhackme.com/p/username.";
  }

  if (!slug || !/^[\w.-]{1,32}$/.test(username)) {
    return "Use up to 32 letters, digits, dots, underscores or hyphens, including a letter or digit.";
  }
  if (!/^https:\/\/ctftime\.org\/user\/[1-9]\d{0,11}$/.test(profileUrl)) {
    return "Enter a profile like https://ctftime.org/user/123.";
  }
  if (name.length > 60 || specialization.length > 60 || bio.length > 500) {
    return "Keep names and specialties within 60 characters and bios within 500.";
  }
  const others = players.filter(player => player !== current);
  if (getMemberByUsername(username, others) || others.some(player =>
    player.slug === slug || player.profileUrl === profileUrl
  )) return "This handle or CTFtime profile is already in use.";

  const player: Member = {
    github: null, website: null, joinedLabel: null,
    ...current,
    username, slug, profileUrl,
    linkedin: linkedin || null,
    tryhackme: tryhackme || null,
    name: name || null,
    specialization: specialization || null,
    bio: bio || null,
  };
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
  const [updated] = await sql`
    UPDATE membership_requests SET status = ${decision}
    WHERE id = ${field(form, "id")} AND status = 'pending' RETURNING id
  `;
  if (!updated) return "This request has already changed. Reload to see its status.";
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

  const event = { id: id || crypto.randomUUID(), name, type, description, url, startsAt: time + ":00+05:30" };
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
  if (section === "Players") {
    error = updatePlayer(site, form);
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
  if (!(await saveSite(site))) return conflict;
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  return null;
}
