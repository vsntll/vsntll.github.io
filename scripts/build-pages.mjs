// Writes p/<id>/index.html for every project, plus sitemap.xml and the hero text and Person data in index.html. Links to #/p/<id> all share the home page's preview card;
// these plain pages carry their own title, description and image. Run after editing projects.js or profile.js: npm run pages
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { projects } from "../js/data/projects.js";
import { profile, lines, education } from "../js/data/profile.js";

const SITE = "https://vsntll.github.io/";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const list = (title, items) => items?.length ? `
      <section class="pp__list"><h2 class="pp__h">${title}</h2><ul>${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : "";

const page = (p) => {
  const line = lines.find((l) => l.id === p.lines[0]);
  const img = p.images?.[0] ?? { src: "assets/og.png", alt: "Avie Vasantlal's projects drawn as a transit map over a small town." };
  const meta = [["When", p.when], ["Role", p.role], ["Team", p.team]].filter(([, v]) => v);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.name)} · Avie Vasantlal</title>
  <meta name="description" content="${esc(p.summary)}">
  <link rel="canonical" href="${SITE}p/${p.id}/">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${SITE}p/${p.id}/">
  <meta property="og:title" content="${esc(p.name)} · Avie Vasantlal">
  <meta property="og:description" content="${esc(p.summary)}">
  <meta property="og:image" content="${SITE}${img.src}">
  <meta property="og:image:alt" content="${esc(img.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml">
  ${["fonts", "tokens", "base", "map", "sections", "project"].map((c) => `<link rel="stylesheet" href="../../css/${c}.css">`).join("\n  ")}
</head>
<body>
  <main data-line="${line.id}">
    <header class="sign" data-line="${line.id}"><div class="sign__inner">
      <a class="sign__back" href="../../">Avie Vasantlal: all projects</a>
      <h1 class="sign__name">${esc(p.name)}</h1>
      <p class="sign__summary">${esc(p.summary)}</p>
      <dl class="sign__meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <div class="sign__links">
        <a class="btn btn--on" href="../../#/p/${p.id}">Open on the map</a>${p.repo ? `
        <a class="btn btn--on" href="${p.repo}">Source on GitHub</a>` : ""}${p.site ? `
        <a class="btn btn--on" href="${p.site}">Live site</a>` : ""}
      </div>
    </div></header>
    <div class="pp"><div class="pp__main">${p.images ? `
      <div class="pp__shots">${p.images.map((i) => `<figure><img src="../../${i.src}" width="${i.w}" height="${i.h}" alt="${esc(i.alt)}"><figcaption>${esc(i.caption)}</figcaption></figure>`).join("")}</div>` : ""}
      <section class="pp__overview">${p.overview.map((t) => `<p>${esc(t)}</p>`).join("")}</section>${list("What I built", p.built)}${list("Under the hood", p.details)}
    </div><aside class="pp__side">${p.results.length ? `
      <section class="pp__results"><h2 class="pp__h">By the numbers</h2><dl>${p.results.map((r) => `<div class="pp__result"><dt class="pp__value">${esc(r.value)}</dt><dd>${esc(r.label)}</dd></div>`).join("")}</dl></section>` : ""}${p.notes ? `
      <section class="pp__notes"><h2 class="pp__h">Scope notes</h2><p>${esc(p.notes)}</p></section>` : ""}
      <section class="pp__stack"><h2 class="pp__h">Stack</h2><ul>${p.stack.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>
    </aside></div>
  </main>
</body>
</html>
`;
};

// Search engines get the name and bio without running any JavaScript.
const person = {
  "@context": "https://schema.org", "@type": "Person",
  name: profile.name, url: SITE, jobTitle: profile.role, description: profile.tagline,
  alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
  sameAs: [profile.links.github, profile.links.linkedin].filter(Boolean),
};
const fill = (html, open, body, close) => {
  const a = html.indexOf(open) + open.length, b = html.indexOf(close, a);
  if (a < open.length || b < 0) throw new Error(`index.html has no ${open}`);
  return html.slice(0, a) + body + html.slice(b);
};
const home = [
  ['<script type="application/ld+json">', JSON.stringify(person).replace(/</g, "\\u003c"), "</script>"],
  ['data-slot="name">', profile.name.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" "), "</h1>"],
  ['data-slot="tagline">', esc(profile.tagline), "</p>"],
  ['data-slot="avail">', `<b>${esc(profile.seeking)}</b><br>${esc(profile.location)}`, "</p>"],
  ['data-slot="bio">', profile.bio.map((t) => `<p>${esc(t)}</p>`).join(""), "</div>"],
].reduce((html, part) => fill(html, ...part), (await readFile(new URL("../index.html", import.meta.url), "utf8")).replace(/\r\n/g, "\n"));

export const files = {
  "index.html": home,
  ...Object.fromEntries(projects.map((p) => [`p/${p.id}/index.html`, page(p)])),
  "sitemap.xml": `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", ...projects.map((p) => `p/${p.id}/`)].map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}
</urlset>
`,
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [path, body] of Object.entries(files)) {
    const url = new URL(`../${path}`, import.meta.url);
    await mkdir(new URL(".", url), { recursive: true });
    await writeFile(url, body);
  }
  console.log(`wrote ${Object.keys(files).length} files`);
}
