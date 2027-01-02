# Avie Vasantlal: portfolio

A static site (HTML, CSS, vanilla ES modules, no build step) for GitHub Pages. The work is drawn as one transit network: disciplines are lines, projects are stations, and the three projects that form one system are the "Turbine to cloud" line (`trunk` in the code and links).

## Run locally

```sh
python -m http.server 8765
```

Then open http://localhost:8765. Project pages live at `p/<id>/`. Clicking a project opens its own live site when it has one (`site` in `projects.js`), otherwise its project page.

## Edit content

Everything is in two data files:

- `js/data/projects.js`: every project (station). Add an object to `projects` and give it a `map` position (viewBox 1240 x 760). The comment at the top lists each field.
- `js/data/profile.js`: name, bio, the "Start here" picks, links, line names, map routes, toolbox (and `shownIn`, which projects prove a tool when their `stack` doesn't name it), the "off the map" personal list, experience, leadership and education.
- `js/data/pushes.json`: last push time and latest commit subject per project repo; the Arrivals board is ordered by it. Don't edit by hand: `.github/workflows/update-board.yml` refreshes it on the 1st and 15th of each month (or run it from the Actions tab, or locally with `python scripts/update-pushes.py`). Automated commits are skipped. Projects with no repo fall back to the end month in `when`.

After editing either file, or the header or footer in `index.html`, run `npm run pages`. It rewrites `embedded/`, `hardware/` and `software/` (a page per kind of role, from `roles` in `profile.js`, each with its own `assets/resume-<id>.pdf`), `p/<id>/` (a plain page per project with its own link preview, used by "Copy link"), `404.html`, `sitemap.xml` (a page's date moves only when its HTML changes), and the parts of `index.html` that search engines should see without JavaScript: hero text, contact links, project links and Person data. `npm test` fails if they are out of date.

Give a project `venue: { kind: "football" | "soccer", x, y }` and it gets a stadium on the map (`js/venue.js`); opening it from the flat map zooms into the field before its `site` loads. The site picks the move up from `sessionStorage.zoom`.

Set `minor: true` on a project to move it from the route chart into "More projects".

Resume slot: put the PDF at `assets/resume.pdf` and run `npm run pages`; the Resume buttons are written only when the file exists, so there is never a dead link. Set `links.resume` to `""` to turn them off. Empty links are hidden.

## What's on the page

- **Network map** (`js/map.js`): hover or tab to a station for a preview card (`js/preview.js`); every station opens its project.
- **Journey planner** (`js/journey.js`, routing in `js/network.js`): below the project list; pick two stations and the map draws the route leg by leg, with each change of line listed. Routes come from `routes` in `js/data/profile.js` plus the trunk, so a new project joins the planner once it is on a route.
- **Line pages** (`#/line/<id>`, `js/line.js`): every station on a line in order, where to change, and the tools used. The legend and the line chips on project pages open them.
- **Arrivals board and Service updates** (`js/arrivals.js`): ordered by `js/data/pushes.json`; the three newest hand-written commit subjects are shown word for word.
- **Station strip** (`js/board.js`): "Now leaving / Now approaching" on every page change.
- **Pocket map** (`css/print.css`): Ctrl+P, or the "Print a pocket map" button in the footer, prints the home page as a short résumé in ink on white.

## Layout

- `css/tokens.css`: colours (night, paper, six line colours), spacing, motion.
- `css/map.css`: first screen and network map; `css/sections.css`: the rest of the home page; `css/project.css`: project pages.
- `js/map.js` map and backdrop, `js/chart.js` project chart, `js/trunk.js`, `js/timetable.js`, `js/project.js` (project pages), `js/main.js` (routing).

Motion can be paused with the button in the top bar, and it is off when the system asks for reduced motion.

Fonts: Overpass and Overpass Mono (SIL Open Font License, `assets/fonts/OFL.txt`).
