import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { files } from "../../scripts/build-pages.mjs";
import { projects } from "../../js/data/projects.js";
import { startHere, roles, experience, toolbox, shownIn } from "../../js/data/profile.js";
import { projectsUsing } from "../../js/network.js";

const at = (path) => new URL(`../../${path}`, import.meta.url);

test("the shareable pages, sitemap and home page text match the data files (if not, run npm run pages)", async () => {
  for (const [path, body] of Object.entries(files)) assert.equal((await readFile(at(path), "utf8")).replace(/\r\n/g, "\n"), body, path);
});

test("every project picture exists, and Start here names real projects", async () => {
  for (const p of projects) for (const i of p.images ?? []) await access(at(i.src));
  for (const id of startHere) assert.ok(projects.some((p) => p.id === id), id);
});

test("every role page has its own resume and names real projects", async () => {
  for (const r of roles) {
    await access(at(`assets/resume-${r.id}.pdf`));
    assert.ok(files[`${r.id}/index.html`].includes(`../assets/resume-${r.id}.pdf`) && !files[`${r.id}/index.html`].includes("assets/resume.pdf"), r.id);
    assert.deepEqual(Object.keys(r.jobs).filter((org) => !experience.some((e) => e.org === org)), [], r.id);
    for (const [id, i] of r.numbers) assert.ok(projects.find((p) => p.id === id)?.results[i], `${r.id} ${id} ${i}`);
    assert.ok(!r.more.some((id) => r.projects.includes(id)), `${r.id} lists a project twice`);
    for (const id of [...r.projects, ...r.more]) assert.ok(projects.some((p) => p.id === id), id);
  }
});

test("every toolbox name leads to at least one project", () => {
  const tools = toolbox.flatMap((g) => g.items);
  for (const t of tools) assert.ok(projectsUsing(t).length, t);
  for (const [t, ids] of Object.entries(shownIn)) assert.ok(tools.includes(t) && ids.every((id) => projects.some((p) => p.id === id)), t);
});

test("project pages carry structured data and the sitemap dates every page", () => {
  for (const p of projects) {
    const data = JSON.parse(files[`p/${p.id}/index.html`].match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    assert.equal(data.name, p.name);
  }
  assert.equal(files["sitemap.xml"].match(/<url><loc>[^<]+<\/loc><lastmod>\d{4}-\d\d-\d\d<\/lastmod><\/url>/g).length, projects.length + roles.length + 1);
});
