import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { files } from "../../scripts/build-pages.mjs";
import { projects } from "../../js/data/projects.js";
import { startHere } from "../../js/data/profile.js";

const at = (path) => new URL(`../../${path}`, import.meta.url);

test("the shareable pages, sitemap and home page text match the data files (if not, run npm run pages)", async () => {
  for (const [path, body] of Object.entries(files)) assert.equal((await readFile(at(path), "utf8")).replace(/\r\n/g, "\n"), body, path);
});

test("every project picture exists, and Start here names real projects", async () => {
  for (const p of projects) for (const i of p.images ?? []) await access(at(i.src));
  for (const id of startHere) assert.ok(projects.some((p) => p.id === id), id);
});
