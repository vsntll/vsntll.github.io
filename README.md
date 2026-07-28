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

- `/` — the single-page scroller (Hero, Projects, Experience, Now,
  About, Contact).
- `/projects/:id` — a full detail page per project (`id` matches a
  project's `id` field in `resume.js`), with the full bullet list. Every
  project card/row on the home page links here.

Nav links use `{ pathname: '/', hash: '#section' }` so they work from
any page, and a `useScrollToHash` hook handles the smooth-scroll since
client-side route changes don't get the browser's native hash-scroll
behavior for free.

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
  project's own page.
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
    data/resume.js       — the single content source (edit this)
    pages/
      Home.jsx           — the "/" scroller
      ProjectPage.jsx     — "/projects/:slug" detail page
    components/          — one component per page section/UI piece
    hooks/                — useInView, useScrollToHash, useKonamiCode
    styles/
      theme.css          — design tokens (colors, fonts, shared animations)
      sections.css       — per-section layout, grouped by component
  scripts/
    import-resume.mjs    — offline PDF -> draft JSON importer
resources/                — reference-only, not committed: the resume
                             PDF and the Claude-designed HTML mockup
                             this site's look is based on
```

## Easter eggs

- Open devtools: there's a styled console banner on load.
- Click the blinking LED next to the name in the nav: cycles the whole
  site's accent color through four oscilloscope-probe presets (see
  `components/ChannelLed.jsx`).
- Type the Konami code (↑↑↓↓←→←→BA) anywhere on the page: pops a
  "debug mode" toast for 5s (`hooks/useKonamiCode.js`).

## Design

The visual design follows the "Signal Bench" direction from the
Claude-generated mockup in `resources/` (kept locally, gitignored — it
contains a personal resume PDF): a dark, cinematic, oscilloscope/PCB
motif using IBM Plex Mono, IBM Plex Sans, and Space Grotesk. Colors and
other design tokens live in `frontend/src/styles/theme.css` — change
`--accent` there to re-theme the whole site.
