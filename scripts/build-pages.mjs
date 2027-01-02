// Writes p/<id>/index.html for every project, a page per role (/embedded/, /hardware/, /software/), 404.html, sitemap.xml, and the parts of index.html search engines should see without JavaScript.
// The plain pages carry their own title, description and image
// and borrow the header and footer from index.html. Run after editing projects.js, profile.js or index.html: npm run pages
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { projects } from "../js/data/projects.js";
import { profile, lines, education, experience, startHere, roles } from "../js/data/profile.js";
import { byId, hrefOf, linesAt, lineInfo, lineLabel, neighbours } from "../js/network.js";
import { ICONS } from "../js/dom.js";

const SITE = "https://vsntll.github.io/";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const list = (title, items) => items?.length ? `
      <section class="pp__list"><h2 class="pp__h">${title}</h2><ul>${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : "";

const story = (s) => `
      <section class="pp__story"><h2 class="pp__h">${esc(s.title)}</h2><dl>${s.steps.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></section>`;

const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="icon icon--${name}">${ICONS[name].map((d) => `<path d="${d}"/>`).join("")}</svg>`;
const letter = (id) => lineInfo(id).letter;

const { github, email, linkedin } = profile.links;
// The Resume buttons appear only once the PDF is actually there, so the link is never dead.
const resume = profile.links.resume && existsSync(new URL(`../${profile.links.resume}`, import.meta.url)) ? profile.links.resume : "";
const btn = (href, ico, text, { label, solid } = {}) => href ? `<a class="btn${solid ? " btn--solid" : ""}" href="${esc(href)}"${href.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener"'}${label ? ` aria-label="${label}"` : ""}>${icon(ico)}<span>${esc(text)}</span></a>` : "";
const mailto = email && `mailto:${email}`;
const contact = (full) => btn(resume, "doc", "Resume", { solid: true, label: full ? "" : "Resume (PDF)" })
  + btn(github, "github", "GitHub", { label: full ? "" : "GitHub" })
  + btn(linkedin, "linkedin", "LinkedIn", { label: full ? "" : "LinkedIn" })
  + btn(mailto, "mail", full ? email : "Email", { solid: !resume, label: full ? "" : "Email" });

// The header and footer of index.html, with links that work from another folder. base is the way back to the site root.
const frame = (base) => {
  const cut = (open, close) => home.slice(home.indexOf(open), home.indexOf(close) + close.length)
    .replace(/href="#\/"/g, `href="${base}"`).replace(/href="#\//g, `href="${base}#/`).replace(/href="assets\//g, `href="${base}assets/`);
  return { header: cut('<a class="skip"', "</header>"), footer: cut("<footer", "</footer>") };
};
const styles = (base, script = "topbar") => `<link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
  ${["fonts", "tokens", "base", "map", "sections", "project"].map((c) => `<link rel="stylesheet" href="${base}css/${c}.css">`).join("\n  ")}
  <script type="module" src="${base}js/${script}.js"></script>`;

const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
const head = ({ title, desc, path, type, img, base, script, extra = "" }) => `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} · Avie Vasantlal</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${SITE}${path}">
  <meta property="og:type" content="${type}">
  <meta property="og:url" content="${SITE}${path}">
  <meta property="og:title" content="${esc(title)} · Avie Vasantlal">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${SITE}${img.src}">
  <meta property="og:image:alt" content="${esc(img.alt)}">
  <meta name="twitter:card" content="summary_large_image">${extra}
  ${styles(base, script)}
</head>`;
const cover = { src: "assets/og.png", alt: "Avie Vasantlal's projects drawn as a transit map over a small town." };

// What the project is, for search engines. Team projects list Avie as a contributor, not the author.
const work = (p) => ({
  "@context": "https://schema.org", "@type": p.repo ? "SoftwareSourceCode" : "CreativeWork",
  name: p.name, description: p.summary, url: `${SITE}p/${p.id}/`, dateCreated: p.start, keywords: p.stack.join(", "),
  [p.team ? "contributor" : "author"]: { "@type": "Person", name: profile.name, url: SITE },
  ...(p.repo && { codeRepository: p.repo }), ...(p.site && { sameAs: p.site }), ...(p.images && { image: p.images.map((i) => SITE + i.src) }),
});

const page = (p) => {
  const { header, footer } = frame("../../");
  const { prev, next = projects[(projects.indexOf(p) + 1) % projects.length] } = neighbours(p); // the last stop on a line leads on to another project
  const line = lines.find((l) => l.id === p.lines[0]);
  const meta = [["Station", p.code], ["When", p.when], ["Role", p.role], ["Team", p.team]].filter(([, v]) => v);
  return `<!doctype html>
<html lang="en">
${head({ title: p.name, desc: p.summary, path: `p/${p.id}/`, type: "article", img: p.images?.[0] ?? cover, base: "../../", script: "project", extra: `\n  ${ld(work(p))}` })}
<body>
  ${header}

  <main id="main" tabindex="-1" data-line="${line.id}">
    <header class="sign" data-line="${line.id}"><div class="sign__inner">
      <a class="sign__back" href="../../">${icon("back")}Back to the map</a>
      <div class="sign__lines">${linesAt(p.id).map((l) => `<a class="sign__chip" href="../../#/line/${l}"><span class="bullet" data-line="${l}" aria-hidden="true">${letter(l)}</span>${lineLabel(l)}</a>`).join("")}</div>
      <h1 class="sign__name">${esc(p.name)}</h1>
      <p class="sign__summary">${esc(p.summary)}</p>
      <dl class="sign__meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <div class="sign__links">${p.repo ? `
        <a class="btn btn--on" href="${p.repo}">Source on GitHub</a>` : ""}${p.site ? `
        <a class="btn btn--on" href="${p.site}">Live site</a>` : ""}
      </div>
    </div><div class="sign__strip" aria-hidden="true"><span class="sign__train"></span></div></header>
    <div class="pp"><div class="pp__main">${p.images ? `
      <div class="pp__shots">${p.images.map((i) => `<figure><img src="../../${i.src}" width="${i.w}" height="${i.h}" alt="${esc(i.alt)}"><figcaption>${esc(i.caption)}</figcaption></figure>`).join("")}</div>` : ""}
      <section class="pp__overview">${p.overview.map((t) => `<p>${esc(t)}</p>`).join("")}</section>${p.flow ? `
      <section class="pp__flow"><h2 class="pp__h">How it flows</h2><ol class="flow" style="--n: ${p.flow.length}"><li class="flow__packet" aria-hidden="true"></li>${p.flow.map(([name, detail]) => `<li class="flow__stop"><span class="flow__dot" aria-hidden="true"></span><b>${esc(name)}</b><span>${esc(detail)}</span></li>`).join("")}</ol></section>` : ""}${p.story ? story(p.story) : ""}${list("What I built", p.built)}${list("Under the hood", p.details)}
    </div><aside class="pp__side">${p.results.length ? `
      <section class="pp__results"><h2 class="pp__h">By the numbers</h2><dl>${p.results.map((r) => `<div class="pp__result"><dt class="pp__value">${esc(r.value)}</dt><dd>${esc(r.label)}</dd></div>`).join("")}</dl></section>` : ""}${p.notes ? `
      <section class="pp__notes"><h2 class="pp__h">Scope notes</h2><p>${esc(p.notes)}</p></section>` : ""}
      <section class="pp__stack"><h2 class="pp__h">Stack</h2><ul>${p.stack.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>
    </aside>
      <nav class="pp__nav" aria-label="More projects">${prev ? `
        <a class="pp__step pp__step--prev" href="../${prev.id}/"><span class="pp__step-k">${icon("back")}Previous project</span><span class="pp__step-n">${esc(prev.name)}</span></a>` : "<span></span>"}
        <a class="pp__step pp__step--next" href="../${next.id}/"><span class="pp__step-k">Next project${icon("arrow")}</span><span class="pp__step-n">${esc(next.name)}</span></a>
      </nav>
    </div>
  </main>

  ${footer}
</body>
</html>
`;
};

// A short page to link in applications for one kind of role. Every Resume button on it opens that role's resume.
const job = (org, points) => {
  const e = experience.find((x) => x.org === org);
  return `
        <li class="job" data-line="${e.line}"><div class="job__head"><span class="bullet" data-line="${e.line}" aria-hidden="true">${letter(e.line)}</span><div><h3 class="job__role">${esc(e.role)}</h3><p class="job__org">${esc(`${e.org} · ${e.where}`)}</p></div><span class="job__when mono">${esc(e.when)}</span></div><ul class="job__points">${points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></li>`;
};
const rolePage = (r) => {
  const link = (id) => `<a href="${byId[id].site || `../p/${id}/`}">${esc(byId[id].name)}</a>`;
  const pdf = `../assets/resume-${r.id}.pdf`;
  const { header, footer } = Object.fromEntries(Object.entries(frame("../")).map(([k, v]) => [k, v.replaceAll("../assets/resume.pdf", pdf)]));
  return `<!doctype html>
<html lang="en">
${head({ title: r.title, desc: r.intro, path: `${r.id}/`, type: "website", img: cover, base: "../", script: "topbar" })}
<body>
  ${header}

  <main id="main" tabindex="-1" data-line="${r.line}">
    <header class="sign" data-line="${r.line}"><div class="sign__inner">
      <a class="sign__back" href="../">${icon("back")}See every project on the map</a>
      <h1 class="sign__name">${esc(r.title)}</h1>
      <p class="sign__summary">${esc(r.intro)}</p>
      <p>${esc(profile.location)}</p>
      <div class="sign__links"><a class="btn btn--on" href="${pdf}" target="_blank" rel="noopener">Resume (PDF)</a><a class="btn btn--on" href="${mailto}">Email</a></div>
    </div><div class="sign__strip" aria-hidden="true"><span class="sign__train"></span></div></header>
    <section class="start" aria-labelledby="role-projects">
      <h2 id="role-projects" class="sub-title">Three projects to start with</h2>
      <ul class="start__list">${r.projects.map((id) => byId[id]).map((p) => card(p, p.site || `../p/${p.id}/`)).join("")}
      </ul>
    </section>
    <div class="pp"><div class="pp__main">${list("What I do", r.does)}
      <section><h2 class="pp__h">Experience</h2><ul class="jobs__list">${Object.entries(r.jobs).map(([org, points]) => job(org, points)).join("")}
      </ul></section>${r.story ? story(byId[r.story].story) : ""}
      <section><h2 class="pp__h">Education</h2><p><b>${esc(education.degree)}</b><br>${esc(`${education.school} · ${education.when}`)}</p></section>
    </div><aside class="pp__side">
      <section class="pp__results"><h2 class="pp__h">By the numbers</h2><dl>${r.numbers.map(([id, i]) => [id, byId[id].results[i]]).map(([id, n]) => `<div class="pp__result"><dt class="pp__value">${esc(n.value)}</dt><dd>${esc(n.label)}<br>${link(id)}</dd></div>`).join("")}</dl></section>
      <section class="pp__stack"><h2 class="pp__h">Skills</h2>${Object.entries(r.skills).map(([group, names]) => `<h3>${esc(group)}</h3><ul>${names.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`).join("")}</section>
      <section class="pp__notes"><h2 class="pp__h">Scope notes</h2><p>${esc(r.notes)}</p></section>
      <section><h2 class="pp__h">More projects</h2><ul class="pp__more">${r.more.map((id) => `<li>${link(id)}</li>`).join("")}</ul></section>
    </aside></div>
  </main>

  ${footer}
</body>
</html>
`;
};

// GitHub Pages serves this for any broken link, at any depth, so its links start from the site root.
const notFound = () => {
  const { header, footer } = frame("/");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page not found · Avie Vasantlal</title>
  <meta name="robots" content="noindex">
  ${styles("/")}
</head>
<body>
  ${header}

  <main id="main" tabindex="-1">
    <div class="sign sign--missing"><div class="sign__inner">
      <h1 class="sign__name">No station here</h1>
      <p class="sign__summary">This link goes to a page that doesn't exist or has moved.</p>
      <div class="sign__links">
        <a class="btn btn--on" href="/">Back to the map</a>
        <a class="btn btn--on" href="/#/projects">See every project</a>
      </div>
    </div></div>
  </main>

  ${footer}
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
const card = (p, href) => `
          <li><a class="start__card" href="${href}" data-line="${p.lines[0]}"><span class="bullet" data-line="${p.lines[0]}" aria-hidden="true">${letter(p.lines[0])}</span><b class="start__name">${esc(p.name)}</b><span class="start__summary">${esc(p.summary)}</span></a></li>`;
const home = [
  ['<script type="application/ld+json">', JSON.stringify(person).replace(/</g, "\\u003c"), "</script>"],
  ['data-slot="name">', profile.name.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" "), "</h1>"],
  ['data-slot="tagline">', esc(profile.tagline), "</p>"],
  ['data-slot="avail">', `<b>${esc(profile.seeking)}</b><br>${esc(profile.location)}`, "</p>"],
  ['data-slot="bio">', profile.bio.map((t) => `<p>${esc(t)}</p>`).join(""), "</div>"],
  ['data-slot="contact">', contact(false), "</div>"],
  ['data-slot="cta">', btn(resume, "doc", "Resume", { solid: true }) + btn(mailto, "mail", "Email"), "</div>"],
  ['data-slot="closing">', resume ? "End of the line. Want the full spec sheet?" : "End of the line. Get in touch.", "</p>"],
  ['data-slot="contact-footer">', contact(true), "</div>"],
  ['data-slot="meta">', esc(profile.location), "</p>"],
  ['data-slot="start">', startHere.map((id) => byId[id]).map((p) => card(p, hrefOf(p))).join("") + "\n        ", "</ul>"],
  // js/chart.js draws the route chart over this list.
  ['data-slot="chart">', `<ul>${projects.filter((p) => !p.minor).map((p) => `
            <li><a href="${hrefOf(p)}">${esc(p.name)}</a></li>`).join("")}
          </ul>`, "</div>"],
  ['data-slot="more-list">', projects.filter((p) => p.minor).map((p) => `
              <li data-line="${p.lines[0]}" data-lines="${p.lines.join(" ")}"><a href="${hrefOf(p)}">${esc(p.name)}</a> <span>${esc(p.when)}</span><p>${esc(p.summary)}</p></li>`).join("") + "\n            ", "</ul>"],
].reduce((html, part) => fill(html, ...part), (await readFile(new URL("../index.html", import.meta.url), "utf8")).replace(/\r\n/g, "\n"));

const pages = {
  "index.html": home,
  ...Object.fromEntries(roles.map((r) => [`${r.id}/index.html`, rolePage(r)])),
  ...Object.fromEntries(projects.map((p) => [`p/${p.id}/index.html`, page(p)])),
};

// A page keeps its sitemap date until its HTML changes, so an unchanged rebuild leaves the sitemap alone.
// shortcut: a hand edit to index.html outside the filled slots doesn't move its date; set it in sitemap.xml by hand if that matters.
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8").then((s) => s.replace(/\r\n/g, "\n"), () => "");
const oldMap = await read("sitemap.xml"), today = new Date().toISOString().slice(0, 10);
const urls = await Promise.all(Object.entries(pages).map(async ([path, body]) => {
  const loc = SITE + path.replace("index.html", "");
  const was = oldMap.split(`<loc>${loc}</loc><lastmod>`)[1]?.slice(0, 10);
  return `  <url><loc>${loc}</loc><lastmod>${was && (await read(path)) === body ? was : today}</lastmod></url>`;
}));

export const files = {
  ...pages,
  "404.html": notFound(),
  "sitemap.xml": `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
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
