# Adaptive Portfolio

A personal portfolio site for Avie Vasantlal — a static React app styled
after the "Signal Bench" design in `resources/`, driven entirely by one
editable data file.

This project previously tried to auto-scrape LinkedIn with a Go backend;
that never got past mock data (see git history if curious). It's now a
plain static site: edit `frontend/src/data/resume.js`, the page updates.

## Stack

- **Frontend:** React 18 + Vite + react-router-dom, plain CSS (custom
  properties for theming, no framework).
- **Content:** one data file, no CMS/database/backend.
- **Resume import:** an offline Node script that drafts new resume
  content from a PDF for you to review — nothing runs server-side.

## Pages

- `/` — the single-page scroller: a CRT-style boot animation, then Hero
  (name + a rotating job-title line), Projects, Experience, Now, About,
  Contact.
- `/projects/:id` — a full detail page per project (`id` matches a
  project's `id` field in `resume.js`), with the full bullet list. Every
  project card/row on the home page links here — **unless** that
  project sets `externalUrl` (see below), in which case it links
  straight to its own standalone page instead.

Nav links use `{ pathname: '/', hash: '#section' }` so they work from
any page, and a `useScrollToHash` hook handles the smooth-scroll since
client-side route changes don't get the browser's native hash-scroll
behavior for free.

A couple of interaction details worth knowing if you're touching the
code:

- The Hero's job title cycles through `hero.titles` (see
  `RotatingTitle.jsx`), animating up from below without changing the
  page's height — keep entries short and one line, or the layout will
  shift on rotation.
- Project rows continuously scale/brighten based on how close they are
  to the vertical center of the viewport as you scroll (largest right
  as they cross the middle), via `hooks/useScrollProximity.js` — not a
  one-shot reveal.

### Linking a project to its own standalone page

Most projects use the generic `/projects/:id` template above. A
project can instead set `externalUrl: '/projects/some-file.html'` in
`resume.js` to link to a fully custom, self-contained page — used for
the RTOS Kernel project, whose case study is its own static HTML file
at `frontend/public/projects/rtos-kernel.html` (served as-is by Vite,
untouched by the React build). `Projects.jsx` links directly to it; if
someone lands on `/projects/rtos-kernel` (the SPA route) anyway,
`ProjectPage.jsx` redirects to `externalUrl`. To add another one, drop
an HTML file in `frontend/public/projects/` and point that project's
`externalUrl` at it.

## Running locally

```sh
cd frontend
npm install
npm run dev       # http://localhost:5173
```

Other commands: `npm run build` (production build to `frontend/dist`),
`npm run preview` (serve that build locally), `npm run lint`.

## Editing the content

Everything on the page — name, headline, bio, education, skills,
experience, projects, contact links, even the footer copyright year's
label — is read from **`frontend/src/data/resume.js`**. Open that file,
edit the values, save. No other file needs to change for a content
update. The file's top comment documents which parts are safe to
regenerate from a resume PDF vs. hand-written copy.

A few fields worth knowing about:

- `projects`: the entry with `featured: true` renders as the large card
  at the top of the Projects section; everything else renders as a
  compact row, in array order. Each project's `id` is also its URL
  slug (`/projects/<id>`) — keep it stable once shared/linked. `summary`
  is the short card copy; `bullets` is the fuller list shown on that
  project's own page. Optional `externalUrl` overrides all of that and
  links to a standalone page instead (see above).
- `hero.titles`: the words that cycle in "Hi, I'm Avie — a(n) ___."
  Keep each one short enough to fit on one line at mobile widths, or
  the reserved space under the headline will need adjusting too (see
  `.hero__role-wrap` in `sections.css`).
- `now`: a status snapshot (not resume content), meant to be updated
  periodically — the `updatedAt` field is a reminder of when you last
  touched it.
- `hero`, `about`, `contact`: hand-written copy/voice, not meant to be
  machine-generated.

### Importing a new resume PDF

When your resume changes, you can draft the structured sections instead
of retyping them:

```sh
cd frontend
npm run import-resume -- ../resources/YourNewResume.pdf
# or, with no argument, it looks for a PDF in ../resources
npm run import-resume
```

This writes `frontend/scripts/imported-resume.json` with parsed
contact info, education, summary, coursework, skills, and per-entry
experience/projects (dates + bullets). It does **not** touch
`resume.js` automatically — PDF text extraction flattens layout, so a
line like `Nittany Motorsports State College, PA` has no reliable way
to know where the company name ends and the city begins. Review the
draft and copy over whatever changed by hand. See
`frontend/scripts/import-resume.mjs`'s top comment for exactly what it
does and doesn't attempt.

## Project structure

```
frontend/
  src/
    data/resume.js        — the single content source (edit this)
    pages/
      Home.jsx            — the "/" scroller
      ProjectPage.jsx      — "/projects/:slug" detail page (redirects to
                             externalUrl if the project sets one)
    components/           — one component per page section/UI piece
                             (Hero, Projects, Experience, Now, About,
                             Contact, Nav, Footer, CrtBoot, RotatingTitle,
                             SignalCanvas, ChannelLed, EasterEggs)
    hooks/                 — useScrollProximity, useScrollToHash,
                             useKonamiCode
    styles/
      theme.css           — design tokens (colors, fonts, shared animations)
      sections.css        — per-section layout, grouped by component
  scripts/
    import-resume.mjs     — offline PDF -> draft JSON importer
  public/
    projects/
      rtos-kernel.html    — standalone RTOS Kernel case-study page,
                             served as a static file (see externalUrl above)
resources/                 — reference-only, not committed: the resume
                             PDF and the Claude-designed HTML mockups
                             this site's look is based on
```

## Easter eggs

- Open devtools: there's a styled console banner on load.
- Click the blinking LED next to the name in the nav: cycles the whole
  site's accent color through four oscilloscope-probe presets (see
  `components/ChannelLed.jsx`).
- Type the Konami code (↑↑↓↓←→←→BA) anywhere on the page: pops a
  "debug mode" toast for 5s (`hooks/useKonamiCode.js`).
- The RTOS Kernel case-study page (`/projects/rtos-kernel.html`) is a
  separate static page and carries its own independent console banner
  and Konami code easter egg — unrelated to the ones above.

## Design

The visual design follows the "Signal Bench" direction from the
Claude-generated mockup in `resources/` (kept locally, gitignored — it
contains a personal resume PDF): a dark, cinematic, oscilloscope/PCB
motif using IBM Plex Mono, IBM Plex Sans, and Space Grotesk. Colors and
other design tokens live in `frontend/src/styles/theme.css` — change
`--accent` there to re-theme the whole site.
