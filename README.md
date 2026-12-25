# Bl0odM0on

Official website for **Bl0odM0on** (Cyber Moon), an Indian Capture The Flag team competing on [CTFtime](https://ctftime.org/team/436089).

Blood Moon is a local team platform with public player profiles, weekly CTF rooms, results and writeups.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 with custom component classes in `app/globals.css` |
| Motion | Native scrolling and CSS transitions, CSS embers, Motion for the menu and accordion |
| Storage | SQLite via Node.js for accounts, sessions, challenges and scores |
| Content | MDX through `next-mdx-remote`, `remark-gfm`, `rehype-slug`, `rehype-pretty-code` and a custom Shiki theme |
| Smooth scroll | Lenis on fine pointers only (disabled for touch and reduced motion) |
| Icons | `lucide-react` plus local brand SVGs in `components/ui/BrandIcons.tsx` |
| Fonts | Self-hosted Space Grotesk, Bebas Neue, JetBrains Mono, Inter and a subset of Noto Serif JP |

## Requirements

- Node.js 24 or later with built-in `node:sqlite` (tested locally on Node 26)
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

All variables are optional for a local run. Copy `.env.example` to `.env.local` and fill in what you need.

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, Open Graph, sitemap, robots and JSON-LD. Defaults to `https://bl0odm0on.vercel.app`. Set this to the real production origin before deploying. |
| `NEXT_PUBLIC_GITHUB_URL` | GitHub profile or organisation link |
| `NEXT_PUBLIC_DISCORD_URL` | Discord invite link |
| `NEXT_PUBLIC_LINKEDIN_URL` | LinkedIn page |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Instagram profile |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Turns into a `mailto:` link |

Every social link is **hidden everywhere** while its variable is empty or unset. There are no placeholder or fake profile links in the footer. Since these values are inlined at build time, rebuild after changing them.

## Pages and routes

| Route | Description |
| --- | --- |
| `/` | Full team narrative: hero, Players, About, Arsenal, Achievements, Writeups preview, Upcoming competition and footer |
| `/achievements` | Full battle record with search, year filter, sort, rating chart and the mobile scoreboard |
| `/members/[username]` | Text-only public player profile |
| `/signup`, `/login`, `/profile` | Register, sign in, edit public details and view joined or hosted rooms |
| `/weekly` | Open, upcoming and completed rooms |
| `/weekly/new` | Schedule or immediately open a room |
| `/weekly/[id]` | Join, publish challenges, submit flags and view standings |
| `/writeups` | The Archive, with search and category, competition, difficulty and sort filters. Shows a dedicated empty state while no writeups are published |
| `/writeups/[slug]` | Article page with syntax highlighting, copy code buttons, table of contents, reading progress, related writeups and previous/next links |
| `/api/ctftime` | Cached JSON endpoint wrapping the CTFtime team API |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | Generated metadata routes |
| anything else | Branded 404 page (`app/not-found.tsx`) |

## Player accounts and weekly rooms

Run a single Node.js server with a writable, persistent SQLite file. The default is `.local/bloodmoon.sqlite` in the project. Git ignores this directory. Set `BLOODMOON_DB` to an absolute path outside any synced folder for private use. Back up this database separately from the source. Keep local environment variables and database files private.

Sign up with a unique username and a password of 12 to 128 characters. Players can add or edit a public name and field from My profile. The username stays fixed. The original team handles and their aliases are reserved. To activate one, set the corresponding server-only `BM_INVITE_...` variable from `.env.example` in `.env.local` to a unique random value, restart the app, and give that value privately to the player. They enter it under **Already on the team roster?** at sign-up. The account then uses the existing team entry. Remove the code after enrollment.

Any signed-in player can host a public room under Weekly CTF. Include a first challenge, point value and case-sensitive flag. Select a start time in India or leave it blank to start immediately. Each room lasts seven days. Create another room for the next week. Hosts can add challenges before closing and cannot score in their own rooms. Players can join in advance, see prompts when the room opens and earn each challenge's points once. Ties go to whoever reached the score first. The room refreshes about every 30 seconds while visible and idle.

Passwords and flags use salted [scrypt](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#scrypt). An HTTP-only cookie identifies a server-side session that expires after seven days. This local version has no password recovery or account administration.

## Editing team data

All content lives in typed data files:

| File | What it controls |
| --- | --- |
| `data/team.ts` | Name, tagline, About paragraph, CTFtime IDs, SEO defaults and snapshot date |
| `data/members.ts` | Reserved team usernames, slugs, CTFtime URLs, optional names and fields |
| `data/competitions.ts` | The 2026 battle record (rank, event points, rating contribution, event URL) plus the "CTF Points vs CTFtime Rating Points" definitions |
| `data/arsenal.ts` | The eight Arsenal rows, descriptions and related writeup links |
| `data/events.ts` | Upcoming competitions. Only one is listed: BYPASS CTF 2026-27 Qualifiers, marked `planned` because participation is not confirmed |
| `data/socials.ts` | Optional footer social links |
| `data/writeups.ts` | Allowed categories, difficulties and shared metadata types |

Team entries use their exact usernames. Only add a confirmed name or specialization. Registered players can manage their public details directly.

### Upcoming competition

`data/events.ts` drives the homepage countdown and the footer "Next competition" link. An event is displayed only while its start time (`startsAt`, ISO 8601 with offset) is in the future. After it starts, the countdown section and the footer link disappear automatically. `status` is `"planned"` unless the team has confirmed participation; the copy never claims confirmation.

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
- If CTFtime is slow, unreachable, returns an error or returns an unexpected shape, the site falls back silently to the verified 2026 snapshot in `data/competitions.ts` and `data/team.ts`. No error state is shown to visitors; the API route reports `source: "snapshot"` and a `reason` for debugging.
- `/api/ctftime` returns the live or fallback result with `Cache-Control: public, s-maxage=21600, stale-while-revalidate=3600`.
- The competition record, roster and member profile URLs are supplied team data and do not depend on the API.

To update the snapshot after a new competition, edit `data/competitions.ts` (and the About totals in `components/home/About.tsx`), then update `ctftime.snapshotUpdated` in `data/team.ts`.

## Visual assets

All artwork in the project was produced for this site. The original supplied logo, `Katana Beneath the Blood Moon.png`, is never modified by any script.

```bash
npm run assets:build
```

This runs two generators in sequence through `scripts/build-assets.mjs`:

1. **`scripts/build_pixel_assets.py`** produces the blood moon disc, desktop and mobile hero paintings, brand marks, `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico` (RGBA frames), the About katana plate, the 1200 x 630 `public/images/og-image.jpg` social card, and textures in `public/textures/`. It needs Python with `pillow`, `numpy` and `scipy`; `fontTools` and `brotli` are optional and let the social card use the self-hosted fonts.
2. **`scripts/build_svg_assets.mjs`** renders the eight member portraits and the About landscape plate from the SVG sources in `scripts/source-art/` using the project's `sharp` dependency.

The command finishes by checking that key outputs exist. The script can also be run with `PYTHON=/path/to/python npm run assets:build`.

Current artwork lives in `public/images/summit.webp`, `public/images/torii.webp`, `public/images/citadel.webp` and `public/logo/brush.webp`. Keep those files when rebuilding legacy artwork. Player profiles use text only.

## Design and implementation notes

- **Palette:** black and near-black surfaces make up most of the page, white and grey carry the type, and crimson is reserved for small accents. This includes the code highlighting theme (`lib/shiki-theme.ts`) and the rating chart.
- **Tailwind layers:** base styles live in `@layer base` and reusable classes (`.btn`, `.eyebrow`, `.mono-label`, `.field-control`, `.section-title`, etc.) live in `@layer components` in `app/globals.css`. This lets utility classes such as spacing, color or `hidden` override them where needed.
- **Reduced motion:** Section reveals, embers, smooth scrolling and CSS animations are disabled or simplified under `prefers-reduced-motion: reduce`.
- **Smooth scrolling:** Section links account for the fixed header. Browsers handle wheel and touch input natively.
- **Accessibility:** skip link, landmark regions, visible focus styles, focus trap and Escape handling in the mobile menu, scroll locking while overlays are open, labelled form controls, `aria-current` navigation states and alt text for artwork.
- The homepage reads players on request. CTFtime uses a separate cache.

## Project structure

```text
app/                    App Router pages, API route, metadata routes, global CSS
components/
  home/                 Hero, About, Arsenal, Members, Achievements, Writeups preview, Upcoming
  layout/               Navbar, Footer, BackToTop, SmoothScroll, Logo
  ui/                   Reveal, Counter, SectionLabel, SmartLink, BrandIcons
  writeups/             Archive explorer, article renderer, TOC, code blocks, callouts
content/
  _templates/writeup.mdx  Reusable writeup template (not published)
  writeups/             Published MDX files (currently only .gitkeep)
data/                   Typed team, member, competition, arsenal, event, social and writeup data
lib/                    CTFtime client, writeup loader, Shiki theme, metadata helpers
public/                 Fonts, images, avatars, logo marks and textures
scripts/                Asset generators and SVG source art
```

## Deployment

Use HTTPS and a Node server with persistent disk. An ephemeral filesystem will lose accounts and results. For multiple server instances, migrate the database to shared storage before deployment.

Checklist before going live:

1. Set `NEXT_PUBLIC_SITE_URL` to the production origin and add any verified social links.
2. Run `npm run typecheck`, `npm run lint` and `npm run build`.
3. Optionally run `npm run assets:build` after editing the logo or artwork sources.
4. Confirm `content/writeups/` contains only real, approved articles.

## Credits

- Fonts: Space Grotesk, Inter, JetBrains Mono, Bebas Neue and Noto Serif JP, self-hosted from Fontsource packages under the SIL Open Font License.
- Logo and derived artwork: supplied by the team. The original logo file is kept unchanged at the repository root.
- Member portraits, landscape plates, textures and the social card: generated by the scripts in `scripts/`.
