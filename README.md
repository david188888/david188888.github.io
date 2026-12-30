# HongYu Liu Homepage

Personal academic homepage for HongYu Liu, built with Next.js, React,
TypeScript, and Tailwind CSS.

- Website: https://david188888.github.io
- GitHub: https://github.com/david188888

## Development

```bash
npm install
npm run dev       # start the local server
npm run test:run  # run the test suite
npm run build     # build the static site in out/
```

The site is exported as static files for GitHub Pages. The default locale is
Chinese (`/`); English pages use the `/en/` prefix.

## Project Layout

```text
src/app/                         Pages and routes
src/components/                  Shared React components
src/config/                      Profile, project, and site data
src/i18n/                        Locale helpers and UI messages
content/posts/                   Published Insights posts
content/drafts/                  Unpublished drafts
content/generated/translations/  Generated translation cache
public/                          Images, files, and other static assets
```

Blog posts are plain Markdown with YAML frontmatter. They use the `.mdx`
extension for naming only; the site parses them with `markdown-it` and does not
use an MDX compiler. The filename becomes the article URL under `/insights/`.

## Homepage content

The homepage shows the name for the current language and four selected articles
from `src/config/featuredResearch.ts`. The carousel rotates every three seconds
while visible. Hovering anywhere over the carousel, focusing it with the keyboard
or holding a touch on the article pauses rotation. It resumes when the reader
leaves. Readers can also select a topic, use the arrow keys or swipe. Reduced
motion disables automatic rotation. The paper and project stay in place.

Featured internship cards display the bilingual `description` in
`src/config/profile.ts`. The note pages are paused. Both `_experience` folders
keep the page source outside the public routes and sitemap until publication.

The editorial masthead collapses into a menu at 850 px. Article text, margin
notes and wide figures have separate measures in `src/components/home/editorial.css`.

Publication demos are configured in `src/config/profile.ts`. Project descriptions,
dated GitHub star snapshots, and competition report URLs live in
`src/config/projects.ts`. The three original competition reports are served from
`public/files/reports/`; report links work in both locales.

## Website analytics

The root layout checks the hostname, page path and browser preference before
loading GA4. Both languages use a single property. Only the production hostname
can load the tag. Google's enhanced measurement handles page loads and history
changes without manual `page_view` events. Keep links into and out of the
unmeasured statistics pages as normal document navigations.

Open `/stats/` or `/en/stats/` and connect a Google account with GA4 read access.
The dashboard defaults to the last 7 days. It also supports today, month to date
and rolling 30- and 90-day periods. Select a day in the list or chart to see
pages, cities and regions, session sources, device types, active visitors, views
and engagement per active user. The summary and daily detail distinguish average
session duration from time that pages were in focus.

The page and location tabs query GA4 separately to avoid double-counting visitors.
The guide to **User explorer** opens Google's template gallery for individual
event timelines. The site stores no visitor histories and requests no additional
tracking or permissions. Tokens and reports stay in page memory. Reloading
requires reconnecting. The optional author login only unlocks article annotations.

Statistics pages are excluded for everyone. Successfully reading a report for
this property automatically excludes future sitewide visits in that browser.
Use **Manage** at the top of the dashboard to change the preference. An explicit
opt-in survives later connections. Each device, browser profile and site origin
has its own preference. Clearing site data resets it. Past visits are unchanged.

Set `NEXT_PUBLIC_GOOGLE_ANALYTICS_CLIENT_ID` locally and the public GitHub Actions
repository variable `GOOGLE_ANALYTICS_CLIENT_ID` for deployment. The static site
uses no OAuth client secret. Without a configured client ID, the page clearly
shows setup is pending and retains the external dashboard link.

See [analytics setup and verification](docs/analytics.md) for Cloud/OAuth setup,
metric definitions and the remaining live-account acceptance steps.

## Related Docs

- [Navigation performance](docs/navigation-performance.md)
- [Insights markup](docs/insights-markup.md)
- [Analytics setup and verification](docs/analytics.md)
- [Drafting, publishing and Notion sync](content/drafts/README.md)
