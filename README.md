# Bl0odM0on

Official website for **Bl0odM0on** (Cyber Moon), an Indian Capture The Flag team competing on [CTFtime](https://ctftime.org/team/436089).

Blood Moon is the official team website with the member roster, competition results, writeups and upcoming competitions.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 with custom component classes in `app/globals.css` |
| Motion | Native scrolling and CSS transitions, CSS embers, Motion for the menu and accordion |
| Content | MDX through `next-mdx-remote`, `remark-gfm`, `rehype-slug`, `rehype-pretty-code` and a custom Shiki theme |
| Smooth scroll | Lenis on fine pointers only (disabled for touch and reduced motion) |
| Icons | `lucide-react` plus local brand SVGs in `components/ui/BrandIcons.tsx` |
| Fonts | Self-hosted Space Grotesk, Bebas Neue, JetBrains Mono, Inter and a subset of Noto Serif JP |

## Requirements

- Node.js 24 or later (tested locally on Node 26)
- npm 10 or newer
- Python 3.10+ **only** if you regenerate images with `npm run assets:build`

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run assets:build` | Regenerate legacy brand artwork and icons |

## Environment variables

All variables are optional for browsing the public site. Copy `.env.example` to `.env.local` and fill in what you need.

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, Open Graph, sitemap, robots and JSON-LD. Defaults to `https://bl0odm0on.vercel.app`. Set this to the real production origin before deploying. |
| `NEXT_PUBLIC_GITHUB_URL` | GitHub profile or organisation link |
| `NEXT_PUBLIC_DISCORD_URL` | Discord invite link |
| `NEXT_PUBLIC_LINKEDIN_URL` | LinkedIn page |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Instagram profile |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Turns into a `mailto:` link |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Server-side Google OAuth web client credentials |
| `GOOGLE_AUTH_ORIGIN` | Optional origin override for Google sign-in, including the port |
| `HUNTER_WHATSAPP_URL` | Server-only WhatsApp community invite for signed-in Hunters. Leave empty to hide the link. |
| `ADMIN_PASSWORD` | Private dashboard password, at least 17 characters |
| `DATABASE_URL` | Pooled Postgres connection for accounts, sessions, requests and published content on Vercel |

Every social link is **hidden everywhere** while its variable is empty or unset. There are no placeholder or fake profile links in the footer. Since these values are inlined at build time, rebuild after changing them.

## Pages and routes

| Route | Description |
| --- | --- |
| `/` | Full team narrative: hero, Members, About, Arsenal, Achievements, Writeups preview, planned competitions and footer |
| `/account` | Google login for Hunters and Members, Hunter username and request status |
| `/account?membership=request` | Membership application for signed-in Hunters |
| `/events` | Public schedule with CTF, Workshop and Webinar filters and external links |
| `/admin` | Password-protected team dashboard, available by direct URL |
| `/achievements` | Full battle record with search, year filter, sort, rating chart and the mobile scoreboard |
| `/members/[username]` | Public team member profile |
| `/writeups` | The Archive, with search and category, competition, difficulty and sort filters. Shows a dedicated empty state while no writeups are published |
| `/writeups/[slug]` | Article page with syntax highlighting, copy code buttons, table of contents, reading progress, related writeups and previous/next links |
| `/api/ctftime` | Cached JSON endpoint wrapping the CTFtime team API and the planned competitions from the team profile |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | Generated metadata routes |
| anything else | Branded 404 page (`app/not-found.tsx`) |

## Google sign-in setup

1. In [Google Auth Platform](https://console.cloud.google.com/auth/clients), configure the app audience and create an OAuth client of type **Web application**. Both login choices use this client and only request `openid email`.
2. Register `http://localhost:3000/api/auth/google/callback` as an authorized redirect URI for local development. For production, register the exact deployed HTTPS origin followed by `/api/auth/google/callback`, for example `https://bl0odm0on.vercel.app/api/auth/google/callback`.
3. Save `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local` and the deployment environment. Keep the secret out of Git. The callback defaults to `http://localhost:3000` during development and uses `NEXT_PUBLIC_SITE_URL` in production. If the browser uses another origin, set `GOOGLE_AUTH_ORIGIN` to that origin and register its callback too.
4. Restart the server or redeploy. Open `/account` on the registered host and choose **Hunter** to create an account. Google sign-in stays disabled until credentials and storage are configured.

Hunter sign-in returns to the homepage. Use **Set username** in the header to choose a unique account username. Usernames ignore case for uniqueness. Signing in alone does not publish a profile.

**Request membership** opens an optional application. The Hunter username prefills the CTFtime handle, which can be edited separately. Hunters submit their CTFtime profile URL, CTF categories, optional display name, bio and links, and a private reason for joining. Pending applicants can check their status or complete an older application. Declined applicants can reapply.

## Editing team data

Open `/admin` to manage Hunter accounts, members, events, membership requests, competition results, the homepage tagline and About text. Set `ADMIN_PASSWORD` to a unique random value of at least 17 characters. For local development, set it in `.env.local` and restart the server.

- **Hunters** lists accounts without approved membership. Search by username, email or status, edit usernames or open a pending request.
- **Requests** shows applications and verified emails. **Approve and publish** grants Member access and adds the profile to **Members** in one transaction. Only the profile is public.
- **Members** manages public profiles. Manually adding a profile does not grant Google account access. Removing a member removes participation, points and the linked approval, returning the account to **Hunters**.

In **Events**, choose **Add event** and enter its name, type, start date and time in IST, HTTP or HTTPS redirect URL and description. Publishing makes it visible at `/events`. Use **Edit** to change any field or remove the listing. The homepage CTFtime calendar remains separate.

Everyone can browse events. **Log in to join** takes visitors through Hunter sign-in and then opens the chosen event. Signed-in Hunters can use **Join event** directly. Approved Members and admin-only sessions do not grant Hunter access. Keep the destination out of public descriptions. The event provider controls access to its own website.

When an event finishes, choose **Edit**, check **Mark as ended** and select **Publish**. It moves to **Previous Events** on the same page. Uncheck the box and publish again to return it to **Upcoming** or **Already started**, based on its start time.

### Vercel setup

1. In the project's **Storage** tab connect a dedicated Neon Postgres database to **Production**. Use password authentication and keep the default `DATABASE_URL` variable name. The server creates the tables on first use.
2. Under **Settings → Environment Variables**, set `ADMIN_PASSWORD` for Production as a sensitive variable. Keep both variables server-only. Use a separate database and password for preview deployments if needed.
3. Redeploy and visit `/admin`. The public site can display the repository defaults without a database, but dashboard access requires both settings. Google sign-in also needs the OAuth credentials above. Sessions, login limits and published edits use Postgres across deployments.

In **Participation**, select a recent or upcoming CTF, check the participating members and choose **Save participation**. The CTF count beside a member opens their competition checklist. Enter each member’s CTF points in either checklist. A blank score displays as pending. Participation and points appear in the public roster and member profiles and carry over when a result uses the same CTFtime event URL. Add LinkedIn and TryHackMe profile URLs under **Members**.

The first save stores the roster, results, participation, community events and homepage text together. Subsequent edits use that snapshot. Outside Vercel, leaving `DATABASE_URL` empty uses `.local/site.sqlite` on a single Node server. Back up that file and keep it out of Git. Local edits are not automatically copied to Postgres.

The initial data and file-managed content live in these files:

| File | What it controls |
| --- | --- |
| `data/team.ts` | Name, tagline, About paragraph, CTFtime IDs, SEO defaults and snapshot date |
| `data/members.ts` | Team usernames, slugs, CTFtime URLs, optional names and fields |
| `data/competitions.ts` | The 2026 battle record (rank, event points, rating contribution, event URL) plus the "CTF Points vs CTFtime Rating Points" definitions |
| `data/arsenal.ts` | The eight Arsenal rows, descriptions and related writeup links |
| `data/events.ts` | Verified fallback snapshot of the competitions listed as planned on the CTFtime team profile |
| `data/socials.ts` | Optional footer social links |
| `data/writeups.ts` | Allowed categories, difficulties and shared metadata types |

Team entries use their exact usernames. Only add a confirmed name or specialization.

### Planned competitions

The homepage section reads the **Plan to participate in CTF events** table directly from the public CTFtime team profile (`https://ctftime.org/team/436089`) through `lib/ctftime-profile.ts`. Every competition listed there is shown: the earliest start is featured with a live countdown and the rest follow as a list. Each entry shows its start time in IST and opens its CTFtime event page; dates parsed from the profile are UTC and are refined with the CTFtime event API when available. The section also links straight to the team profile. Events are filtered to future start times and sorted by start, so past entries drop out automatically.

Entries are presented as planned because the profile lists intent to participate, not confirmed registration. If the profile is unreachable, returns an unexpected layout or returns malformed rows, the page falls back to the verified snapshot in `data/events.ts` and shows a notice. When updating the schedule, edit the snapshot in `data/events.ts` (event ID, exact name, start time with offset and CTFtime event URL), then update `ctftime.snapshotUpdated` in `data/team.ts`. The footer link always points to `/#upcoming`, where the empty state appears when nothing is listed.

## Publishing writeups

No writeups are published in the repository. The Archive is intentionally empty until the team supplies real articles, and the site shows a finished empty state instead of sample content.

To publish one:

1. Copy `content/_templates/writeup.mdx` to `content/writeups/<slug>.mdx`.
   - Use lowercase letters, numbers and hyphens only. The filename becomes the URL: `content/writeups/example-challenge.mdx` lives at `/writeups/example-challenge`.
   - Files and folders starting with `_` are ignored, which is why the template is kept outside `content/writeups`.
2. Fill in the frontmatter:

   | Field | Rules |
   | --- | --- |
   | `title`, `description` | Required strings |
   | `date` | Required `YYYY-MM-DD`; used for ordering (newest first) and metadata |
   | `category` | One of `Web`, `Crypto`, `Forensics`, `OSINT`, `Reverse Engineering`, `Pwn`, `Blockchain`, `Miscellaneous` |
   | `competition` | Competition name and year; drives the Competition filter |
   | `difficulty` | `Introductory`, `Intermediate` or `Advanced` |
   | `author` | Exact CTFtime username of a team member |
   | `tags` | Optional list of up to 8 short tags |
   | `readingTime` | Optional number of minutes; calculated from the body when omitted |
   | `draft` | Set to `false` only when the article is ready to publish. `true` hides it from every list and route |

3. Write the body in MDX. The template includes an optional `<Callout>` component:

   ```mdx
   <Callout type="tip" title="Lesson learned">
   Callouts support `note`, `tip`, `warning` and `flag`.
   </Callout>
   ```

   Fenced code blocks are highlighted by Shiki with the site's red, grey and white theme. Add `showLineNumbers` to a fence for line numbers, and `{2}` style annotations to highlight specific lines. A copy button is added automatically to every block.

4. Headings (`##` and `###`) are collected into the table of contents and receive anchor ids. Related writeups are scored by shared category, competition, author and tags; previous and next links follow the date order.
5. Restart the dev server or rebuild. Invalid frontmatter is skipped with a warning in development, and `draft: true` files return 404 on direct requests.

Content integrity rules used throughout the site: do not publish invented flags, results, team claims, roles, bios, certifications or social links. Use only verified team material, and never include an em dash in site copy.

## CTFtime integration

- `lib/ctftime.ts` requests `https://ctftime.org/api/v1/teams/436089/` with a 6 second timeout and a 6 hour revalidation window (`tags: ["ctftime-team"]`).
- The response is validated field by field before use. On success, the panel in the Achievements area shows the verified 2026 country and global placement from the API.
- `lib/ctftime-profile.ts` requests the team profile HTML with the same timeout, caches it for six hours (`tags: ["ctftime-profile", "ctftime-planned"]`), parses the "Plan to participate in CTF events" table and checks each event's start against `https://ctftime.org/api/v1/events/<id>/` (`tags: ["ctftime-events", "ctftime-event-<id>"]`). A heading with a table and no event rows is treated as a valid empty schedule; missing rows, bad URLs, bad dates or duplicate event IDs invalidate the parse.
- If CTFtime is slow, unreachable, returns an error or returns an unexpected shape, the site falls back silently to the verified snapshots: `data/competitions.ts` and `data/team.ts` for the team panel, and `data/events.ts` for planned competitions. No error state is shown to visitors; the API route reports `source: "snapshot"` and a `reason` for debugging.
- `/api/ctftime` returns the team result under its own fields plus `planned` for the profile schedule, with `Cache-Control: public, s-maxage=21600, stale-while-revalidate=3600`.
- The competition record, roster and member profile URLs are supplied team data and do not depend on the API.

To update the record snapshot after a new competition, edit `data/competitions.ts` (and the About totals in `components/home/About.tsx`), then update `ctftime.snapshotUpdated` in `data/team.ts`. Update the planned events snapshot in `data/events.ts` when the team profile schedule changes.

## Visual assets

All artwork in the project was produced for this site. The original supplied logo, `Katana Beneath the Blood Moon.png`, is never modified by any script.

```bash
npm run assets:build
```

This runs two generators in sequence through `scripts/build-assets.mjs`:

1. **`scripts/build_pixel_assets.py`** produces the blood moon disc, desktop and mobile hero paintings, brand marks, `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico` (RGBA frames), the About katana plate, the 1200 x 630 `public/images/og-image.jpg` social card, and textures in `public/textures/`. It needs Python with `pillow`, `numpy` and `scipy`; `fontTools` and `brotli` are optional and let the social card use the self-hosted fonts.
2. **`scripts/build_svg_assets.mjs`** renders the eight member portraits and the About landscape plate from the SVG sources in `scripts/source-art/` using the project's `sharp` dependency.

The command finishes by checking that key outputs exist. The script can also be run with `PYTHON=/path/to/python npm run assets:build`.

Current artwork lives in `public/images/summit.webp`, `public/images/torii.webp`, `public/images/citadel.webp` and `public/logo/brush.webp`. Keep those files when rebuilding legacy artwork. Member profiles use text only.

## Design and implementation notes

- **Palette:** black and near-black surfaces make up most of the page, white and grey carry the type, and crimson is reserved for small accents. This includes the code highlighting theme (`lib/shiki-theme.ts`) and the rating chart.
- **Tailwind layers:** base styles live in `@layer base` and reusable classes (`.btn`, `.eyebrow`, `.mono-label`, `.field-control`, `.section-title`, etc.) live in `@layer components` in `app/globals.css`. This lets utility classes such as spacing, color or `hidden` override them where needed.
- **Reduced motion:** Section reveals, embers, smooth scrolling and CSS animations are disabled or simplified under `prefers-reduced-motion: reduce`.
- **Smooth scrolling:** Section links account for the fixed header. Browsers handle wheel and touch input natively.
- **Accessibility:** skip link, landmark regions, visible focus styles, focus trap and Escape handling in the mobile menu, scroll locking while overlays are open, labelled form controls, `aria-current` navigation states and alt text for artwork.
- The homepage renders on request. CTFtime uses a separate six-hour cache for the team API and profile.

## Project structure

```text
app/                    App Router pages, API route, metadata routes, global CSS
components/
  home/                 Hero, About, Arsenal, Members, Achievements, Writeups preview, PlannedEvents
  layout/               Navbar, Footer, BackToTop, SmoothScroll, Logo
  ui/                   Reveal, Counter, SectionLabel, SmartLink, BrandIcons
  writeups/             Archive explorer, article renderer, TOC, code blocks, callouts
content/
  _templates/writeup.mdx  Reusable writeup template (not published)
  writeups/             Published MDX files (currently only .gitkeep)
data/                   Typed team, member, competition, arsenal, event, social and writeup data
lib/                    CTFtime clients, writeup loader, Shiki theme, metadata helpers
public/                 Fonts, images, avatars, logo marks and textures
scripts/                Asset generators and SVG source art
```

## Deployment

Use HTTPS and persistent storage for accounts and dashboard edits. On Vercel, configure Postgres as described above. Next.js caches CTFtime data separately.

Checklist before going live:

1. Set `NEXT_PUBLIC_SITE_URL` to the production origin and add any verified social links.
2. Run `npm run typecheck`, `npm run lint` and `npm run build`.
3. Optionally run `npm run assets:build` after editing the logo or artwork sources.
4. Confirm `content/writeups/` contains only real, approved articles.

## Credits

- Fonts: Space Grotesk, Inter, JetBrains Mono, Bebas Neue and Noto Serif JP, self-hosted from Fontsource packages under the SIL Open Font License.
- Logo and derived artwork: supplied by the team. The original logo file is kept unchanged at the repository root.
- Member portraits, landscape plates, textures and the social card: generated by the scripts in `scripts/`.
