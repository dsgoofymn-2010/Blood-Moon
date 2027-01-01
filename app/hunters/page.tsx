import { WindScene } from "@/components/ui/WindScene";
import { listHunters } from "@/lib/accounts";
import { createPageMetadata } from "@/lib/metadata";
import "./hunters.css";

export const metadata = createPageMetadata({
  title: "Hunters",
  description: "Meet the Blood Moon Hunters and see their favorite CTF categories.",
  path: "/hunters",
});

export default async function HuntersPage() {
  const hunters = await listHunters();
  return (
    <section className="hunters-page">
      <header>
        <WindScene scene="citadel" />
        <div className="container-shell">
          <h1 className="section-title">Hunters<span className="text-crimson">.</span></h1>
        </div>
      </header>
      <div className="container-shell">
        {hunters.length ? (
          <ul className="hunter-list">
            {hunters.map(({ username, categories }) => (
              <li key={username}>
                <strong>{username}</strong>
                <span><span className="sr-only">Favorite categories </span>{categories.join(", ")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-t border-line py-8 text-lg text-smoke">No hunters listed yet.</p>
        )}
      </div>
    </section>
  );
}
