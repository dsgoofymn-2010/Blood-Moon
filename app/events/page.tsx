import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { WindScene } from "@/components/ui/WindScene";
import { createPageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/site";
import { eventTypes, type CommunityEvent } from "@/lib/events";
import { formatPlannedDate, formatPlannedTime } from "@/lib/utils";
import "./events.css";

export const metadata = createPageMetadata({
  title: "Events",
  description: "Find Blood Moon CTFs, hands-on workshops and live webinars.",
  path: "/events",
});

function Schedule({ title, events }: { title: string; events: CommunityEvent[] }) {
  if (!events.length) return null;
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
            <a href={event.url} target="_blank" rel="noopener noreferrer" aria-label={"Open " + event.name + " in a new tab"}>
              Open event <ArrowUpRight size={19} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function getSchedule(type?: string) {
  const selected = eventTypes.find(kind => kind.toLowerCase() === type);
  const { events } = await getSite();
  const visible = events.filter(event => !selected || event.type === selected);
  const now = Date.now();
  const upcoming = visible.filter(event => Date.parse(event.startsAt) >= now);
  const previous = visible.filter(event => Date.parse(event.startsAt) < now).reverse();
  return { selected, upcoming, previous };
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { selected, upcoming, previous } = await getSchedule((await searchParams).type);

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
        {!upcoming.length && !previous.length && (
          <div className="event-empty">
            <h2>No {selected ? selected + "s" : "events"} scheduled yet.</h2>
            {selected ? <Link href="/events" scroll={false}>View all events <ArrowRight size={18} aria-hidden /></Link>
              : <Link href="/#upcoming">See the team’s CTFtime calendar <ArrowRight size={18} aria-hidden /></Link>}
          </div>
        )}
        <Schedule title="Upcoming" events={upcoming} />
        <Schedule title="Already started" events={previous} />
      </div>
    </div>
  );
}
