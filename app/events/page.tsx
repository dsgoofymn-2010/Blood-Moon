import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { WindScene } from "@/components/ui/WindScene";
import { createPageMetadata } from "@/lib/metadata";
import { getAccount } from "@/lib/accounts";
import { getSite } from "@/lib/site";
import { eventTypes, type CommunityEvent } from "@/lib/events";
import { formatPlannedDate, formatPlannedTime } from "@/lib/utils";
import "./events.css";

export const metadata = createPageMetadata({
  title: "Events",
  description: "Find Blood Moon CTFs, hands-on workshops and live webinars.",
  path: "/events",
});

async function Schedule({ title, events }: { title: string; events: CommunityEvent[] }) {
  if (!events.length) return null;
  const account = await getAccount();
  return (
    <section className="event-schedule">
      <h2>{title}</h2>
      <ul>
        {events.map(event => (
          <li key={event.id}>
            <time dateTime={event.startsAt}>
              {formatPlannedDate(event.startsAt)}
              <span>{formatPlannedTime(event.startsAt)}</span>
            </time>
            <div>
              <span className="event-kind">{event.type}</span>
              <h3>{event.name}</h3>
              <p>{event.description}</p>
            </div>
            {event.ended ? <span className="event-status">Ended</span> : !account ? (
              <Link href={"/account?join=" + encodeURIComponent(event.id)} aria-label={"Log in to join " + event.name}>
                Log in to join <ArrowRight size={19} aria-hidden />
              </Link>
            ) : account.isPlayer ? (
              <a href={"/events/" + encodeURIComponent(event.id) + "/join"} target="_blank" rel="noopener noreferrer"
                aria-label={"Join " + event.name + " in a new tab"}>
                Join event <ArrowUpRight size={19} aria-hidden />
              </a>
            ) : <span className="event-status">Players only</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

async function getSchedule(type?: string) {
  const selected = eventTypes.find(kind => kind.toLowerCase() === type);
  const { events } = await getSite();
  const now = Date.now();
  const upcoming: CommunityEvent[] = [];
  const started: CommunityEvent[] = [];
  const previous: CommunityEvent[] = [];
  for (const event of events) {
    if (selected && event.type !== selected) continue;
    if (event.ended) previous.push(event);
    else if (Date.parse(event.startsAt) <= now) started.push(event);
    else upcoming.push(event);
  }
  return { selected, upcoming, started: started.reverse(), previous: previous.reverse() };
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { selected, upcoming, started, previous } = await getSchedule((await searchParams).type);

  return (
    <div className="events-page">
      <header>
        <WindScene scene="torii" />
        <div className="container-shell">
          <h1 className="section-title">Events<span className="text-crimson">.</span></h1>
          <p>Play a CTF, join a hands-on workshop or tune in to a live webinar with Blood Moon.</p>
        </div>
      </header>
      <div className="container-shell">
        <nav aria-label="Filter events">
          <Link href="/events" scroll={false} aria-current={!selected ? "page" : undefined}>All</Link>
          {eventTypes.map(kind => (
            <Link key={kind} href={"/events?type=" + kind.toLowerCase()} scroll={false}
              aria-current={kind === selected ? "page" : undefined}>{kind}s</Link>
          ))}
        </nav>
        {!upcoming.length && !started.length && !previous.length && (
          <div className="event-empty">
            <h2>No {selected ? selected + "s" : "events"} scheduled yet.</h2>
            {selected ? <Link href="/events" scroll={false}>View all events <ArrowRight size={18} aria-hidden /></Link>
              : <Link href="/#upcoming">See the team’s CTFtime calendar <ArrowRight size={18} aria-hidden /></Link>}
          </div>
        )}
        <Schedule title="Upcoming" events={upcoming} />
        <Schedule title="Already started" events={started} />
        <Schedule title="Previous Events" events={previous} />
      </div>
    </div>
  );
}
