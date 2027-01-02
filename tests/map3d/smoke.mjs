// Browser smoke tests for the 3D map toggle. Run: npm run test:smoke (uses the installed Chrome).
import { createServer } from "node:http";
import { readdir, readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { chromium, devices } from "playwright";

const root = fileURLToPath(new URL("../../", import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg" };
const server = createServer(async (req, res) => {
  const path = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  if (!path.startsWith(normalize(root))) { res.writeHead(403); return res.end(); }
  try {
    const file = /[\\/]$/.test(path) ? join(path, "index.html") : path;
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
    res.end(body);
  } catch { res.writeHead(404, { "content-type": "text/html" }); res.end(await readFile(join(root, "404.html"))); } // as GitHub Pages does
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;
const channel = process.env.PW_CHANNEL ?? "chrome";

const results = [];
async function check(name, fn, launch = {}, context = {}) {
  const browser = await chromium.launch({ channel, ...launch });
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 860 }, ...context })).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  try { await fn(page, errors); results.push(["ok", name]); }
  catch (e) { results.push(["FAIL", name, e.message.split("\n")[0]]); }
  finally { await browser.close(); }
}
const toggle = (page) => page.locator('[data-slot="toggle3d"]');
const open3d = async (page) => { await toggle(page).click(); await page.waitForSelector(".map3d canvas", { timeout: 20000 }); await page.waitForFunction(() => window.__map3d?.frame() > 2, null, { timeout: 20000 }); };

await check("toggle is hidden without WebGL", async (page) => {
  await page.goto(base);
  await page.waitForSelector(".map");
  assert.equal(await toggle(page).isVisible(), false);
}, { args: ["--disable-webgl", "--disable-webgl2", "--disable-gpu", "--disable-software-rasterizer"] });

await check("3D view loads with no console errors and one canvas", async (page, errors) => {
  await page.goto(base + "?debug");
  await open3d(page);
  assert.equal(await page.locator(".map3d canvas").count(), 1);
  assert.equal(await page.locator(".map").isVisible(), false);
  assert.deepEqual(errors, []);
});

await check("toggling 4 times leaves one canvas at most and the 2D map showing", async (page) => {
  await page.goto(base + "?debug");
  await open3d(page);
  await toggle(page).click(); await toggle(page).click(); await page.waitForSelector(".map3d canvas");
  await toggle(page).click();
  assert.ok((await page.locator("canvas").count()) <= 1);
  assert.equal(await page.locator(".map").isVisible(), true);
  assert.equal(await toggle(page).getAttribute("aria-pressed"), "false");
});

await check("opening a line page stops rendering, coming back resumes", async (page) => {
  await page.goto(base + "?debug");
  await open3d(page);
  await page.evaluate(() => { location.hash = "#/line/ml"; });
  // The page transition takes a moment; rendering must stop within 5 s and stay stopped.
  let f1 = -1, f2 = -2;
  for (let i = 0; i < 10 && f1 !== f2; i++) { f1 = await page.evaluate(() => window.__map3d.frame()); await page.waitForTimeout(500); f2 = await page.evaluate(() => window.__map3d.frame()); }
  assert.equal(f2, f1, "still rendering on the line page");
  await page.evaluate(() => { location.hash = "#/"; });
  await page.waitForTimeout(1500);
  assert.ok((await page.evaluate(() => window.__map3d.frame())) > f1);
});

await check("a blocked 3D library falls back to the 2D map with a message", async (page) => {
  await page.route("**/three.module.js", (r) => r.abort());
  await page.goto(base);
  await toggle(page).click();
  await page.waitForFunction(() => /couldn.t load/.test(document.querySelector('[data-slot="msg3d"]')?.textContent ?? ""), null, { timeout: 15000 });
  assert.equal(await page.locator(".map").isVisible(), true);
  assert.equal(await toggle(page).getAttribute("aria-pressed"), "false");
});

await check("a one-finger swipe over the 3D view scrolls the page", async (page) => {
  await page.goto(base + "?debug");
  await open3d(page);
  await page.locator(".map3d canvas").scrollIntoViewIfNeeded();
  const box = await page.locator(".map3d canvas").boundingBox(); // the toggle click already scrolled the map into view
  const before = await page.evaluate(() => scrollY);
  if (process.env.BREAK_TOUCH) await page.evaluate(() => { document.querySelector(".map3d canvas").style.touchAction = "none"; });
  const cdp = await page.context().newCDPSession(page);
  const x = Math.round(box.x + box.width / 2), y = Math.round(box.y + box.height / 2);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] });
  for (let i = 1; i <= 10; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - i * 20, id: 1 }] }); await page.waitForTimeout(16); }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(600);
  assert.ok((await page.evaluate(() => scrollY)) > before + 50, "page did not scroll");
  // CDP touches ignore touch-action in Chrome, so also pin the setting that lets a real phone scroll.
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".map3d canvas")).touchAction), "pan-y");
  assert.equal(await page.locator(".map3d__explore").getAttribute("aria-pressed"), "false");
}, {}, { ...devices["iPhone 12"], defaultBrowserType: undefined });

await check("opening a stadium zooms into its field, then opens the site; Back shows a clean map", async (page) => {
  await page.goto(base);
  await page.waitForTimeout(1500);
  await page.context().route("https://vsntll.github.io/**", (r) => r.fulfill({ contentType: "text/html", body: "live site" }));
  await page.locator('.stn[data-id="xsnap"] .stn__hit').click();
  await page.waitForSelector(".dive__field");
  await page.waitForURL("https://vsntll.github.io/xSnap/");
  await page.goBack();
  await page.waitForSelector(".map");
  assert.equal(await page.locator(".dive").count(), 0);
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains("is-paused")), false);
});

await check("a station label opens its project", async (page) => {
  await page.goto(base + "?debug");
  await open3d(page);
  await page.context().route("https://vsntll.github.io/**", (r) => r.fulfill({ contentType: "text/html", body: "live site" }));
  await page.locator(".map3d__label", { hasText: "RTOS" }).evaluate((a) => a.click());
  await page.waitForURL("https://vsntll.github.io/RTOS-Kernel-From-Scratch/");
});

await check("on a phone the flat map fits the screen with every station name showing inside it", async (page) => {
  await page.goto(base);
  await page.waitForTimeout(1500);
  await page.locator(".map").scrollIntoViewIfNeeded();
  const r = await page.evaluate(() => {
    const m = document.querySelector(".map").getBoundingClientRect();
    const ls = [...document.querySelectorAll(".stn__label")];
    return { w: m.width, vw: innerWidth, h: m.height, vh: innerHeight, hidden: ls.filter((t) => getComputedStyle(t).display === "none").length,
      out: ls.filter((t) => { const q = t.getBoundingClientRect(); return q.left < m.left - 1 || q.right > m.right + 1 || q.top < m.top - 1 || q.bottom > m.bottom + 1; }).map((t) => t.textContent) };
  });
  assert.ok(r.w <= r.vw, `map ${r.w}px is wider than the screen ${r.vw}px`);
  assert.ok(r.h <= r.vh, `map ${r.h}px is taller than the screen ${r.vh}px`);
  assert.equal(r.hidden, 0, "station names are hidden");
  assert.deepEqual(r.out, [], "names outside the map");
}, {}, { ...devices["iPhone 12"], defaultBrowserType: undefined });

await check("project lines grow smoothly with the scroll, not a row at a time", async (page) => {
  await page.goto(base);
  await page.waitForTimeout(1000);
  // The lane segment below a station: read its drawn fraction at small scroll steps through its row.
  const row = page.locator(".chart__row").nth(3);
  const top = await row.evaluate((r) => r.getBoundingClientRect().top + scrollY - innerHeight * 0.65);
  const seen = new Set();
  for (let k = 0; k < 24; k++) {
    await page.evaluate((y) => scrollTo(0, y), top + k * 12);
    await page.waitForTimeout(60);
    const f = await row.evaluate((r) => { const m = getComputedStyle(r.querySelector(".lane--down"), "::after").transform; return m === "none" ? 1 : +new DOMMatrix(m).d.toFixed(2); });
    seen.add(f);
  }
  const mid = [...seen].filter((f) => f > 0.05 && f < 0.95);
  assert.ok(mid.length >= 3, `only ${mid.length} in-between states: ${[...seen].join(", ")}`);
});

await check("the trunk packets move without re-laying out the page every frame", async (page) => {
  await page.goto(base);
  await page.waitForTimeout(1000);
  await page.locator(".trunk__track").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const cdp = await page.context().newCDPSession(page);
  const events = [];
  cdp.on("Tracing.dataCollected", (d) => events.push(...d.value));
  await cdp.send("Tracing.start", { categories: "devtools.timeline", transferMode: "ReportEvents" });
  await page.waitForTimeout(1500);
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.end"); await done;
  const layouts = events.filter((e) => e.name === "Layout").length;
  assert.ok(layouts < 10, `${layouts} layout passes in 1.5s of standing still`);
});

await check("on a phone the menu opens, lists the sections and closes after a pick", async (page) => {
  await page.goto(base);
  await page.waitForTimeout(800);
  const about = page.locator(".topnav a", { hasText: "About" });
  assert.equal(await about.isVisible(), false, "menu should start closed");
  await page.locator(".menu-toggle").click();
  assert.ok(await about.isVisible(), "About link not shown after opening the menu");
  await about.click();
  await page.waitForTimeout(1200);
  assert.equal(await about.isVisible(), false, "menu should close after a pick");
  assert.ok(await page.evaluate(() => Math.abs(document.getElementById("about").getBoundingClientRect().top) < 120), "did not scroll to About");
  const off = await page.evaluate(() => [...document.querySelectorAll(".topbar a, .topbar button")].filter((e) => e.offsetParent && (e.getBoundingClientRect().right > screen.width + 1 || e.getBoundingClientRect().width < 30)).map((e) => e.getAttribute("aria-label") || e.textContent.trim()));
  assert.deepEqual(off, [], "top bar controls off the screen");
  await page.locator(".menu-toggle").click();
  assert.ok(await page.locator(".topbar a", { hasText: "GitHub" }).isVisible(), "GitHub not reachable from the menu");
}, {}, { ...devices["iPhone SE"], defaultBrowserType: undefined });

await check("link previews have a title, description and an image that loads", async (page) => {
  await page.goto(base);
  const og = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("meta[property^='og:'], meta[name^='twitter:']")].map((m) => [m.getAttribute("property") || m.getAttribute("name"), m.content])));
  for (const k of ["og:title", "og:description", "og:image", "og:url", "twitter:card"]) assert.ok(og[k], `missing ${k}`);
  assert.match(og["og:image"], /^https:\/\/vsntll\.github\.io\/.+\.png$/);
  const local = base + og["og:image"].replace("https://vsntll.github.io/", "");
  const r = await page.request.get(local);
  assert.equal(r.status(), 200, "preview image missing");
});

await check("the name, bio and Person data are in the HTML without JavaScript", async (page) => {
  await page.goto(base);
  assert.equal(await page.locator("h1").innerText().then((t) => t.replace(/\s+/g, " ")), "Avie Vasantlal");
  assert.ok((await page.locator('[data-slot="bio"]').innerText()).length > 100, "bio is empty");
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://vsntll.github.io/");
  const person = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  assert.equal(person["@type"], "Person");
  assert.equal(person.sameAs.length, 2);
  const { projects } = await import("../../js/data/projects.js");
  const linked = await page.locator("main a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  for (const p of projects) assert.ok(linked.includes(p.site || `p/${p.id}/`), `${p.id} has no link in the plain HTML`);
}, {}, { javaScriptEnabled: false });

await check("clicking a project opens its live site or its own page, and Back returns to the same spot", async (first) => {
  await first.context().route("https://vsntll.github.io/**", (r) => r.fulfill({ contentType: "text/html", body: "<title>live site</title>" }));
  for (const [q, to] of [
    ['.chart a[href="p/ground-station/"]', base + "p/ground-station/"], [".chart__name a >> text=RTOS", "https://vsntll.github.io/RTOS-Kernel-From-Scratch/"], [".chart__name a >> text=xValue", "https://vsntll.github.io/xValue/"],
    ['.stn[data-id="xvalue"]', "https://vsntll.github.io/xValue/"], ['.stn[data-id="sdrlab"]', base + "p/sdrlab/"],
    [".start__card >> nth=0", base + "p/sorting-cell/"], [".arr__link >> nth=0", null],
    [".trunk__link >> nth=0", "https://vsntll.github.io/Gas-Turbine-Speed-Governor/"], [".job__link", base + "p/nittany-motorsports/"],
  ]) {
    const page = await first.context().newPage(); // a tab each, so no scroll position carries over
    await page.goto(base);
    await page.waitForSelector(".chart__row");
    const link = page.locator(q).first();
    await link.scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => scrollY);
    const url = to ?? await link.evaluate((a) => a.href); // the board order changes with every refresh
    await link.click();
    await page.waitForURL(url);
    await page.goBack();
    await page.waitForSelector(".chart__row");
    await page.waitForTimeout(1200); // a late jump to the top would show by now
    const back = await page.evaluate(() => scrollY);
    assert.ok(Math.abs(back - y) < 150, `${q}: left at ${y}px, Back landed at ${back}px`);
    await page.close();
  }
});

await check("old #/p/ links land on the project page, and unknown ones on the 404 page", async (page) => {
  await page.goto(base + "#/p/xvalue");
  await page.waitForURL(base + "p/xvalue/");
  await page.goto(base + "#/p/nope");
  await page.waitForURL(base + "404.html");
});

await check("on a phone Resume and Email show under the availability line without opening the menu", async (page) => {
  await page.goto(base);
  const cta = page.locator(".legend__cta a");
  assert.deepEqual(await cta.allInnerTexts(), ["Resume", "Email"]);
  for (const a of await cta.all()) assert.ok(await a.isVisible() && (await a.boundingBox()).y < 600, "not on the first screen");
  assert.equal((await page.request.get(base + (await cta.first().getAttribute("href")))).status(), 200, "resume missing");
}, {}, { ...devices["iPhone SE"], defaultBrowserType: undefined });

await check("Start here comes right after the first screen, and the small projects fold under More", async (page) => {
  await page.goto(base);
  await page.waitForSelector(".chart__row");
  assert.ok(await page.evaluate(() => document.querySelector(".hero").nextElementSibling.matches(".start")));
  assert.equal(await page.locator(".more__list a").first().isVisible(), false, "More should start closed");
  await page.locator(".linefilter__btn", { hasText: "Academic" }).click();
  assert.ok(await page.locator('.more__list a[href="p/memory-allocator/"]').isVisible(), "a filter match stayed hidden in More");
  assert.match(await page.locator(".linefilter__status").innerText(), /^3 projects/);
  await page.locator('.more__list a[href="p/memory-allocator/"]').click();
  await page.waitForURL(base + "p/memory-allocator/");
});

for (const [name, context] of [["a laptop", {}], ["a phone", { ...devices["iPhone SE"], defaultBrowserType: undefined }]]) {
  await check(`every plain project page has contact links and working previous and next links on ${name}`, async (page, errors) => {
    const seen = new Set();
    for (const id of await readdir(join(root, "p"))) {
      await page.goto(`${base}p/${id}/`);
      for (const q of ["resume.pdf", "mailto:", "linkedin.com", "github.com/vsntll"]) assert.ok(await page.locator(`footer a[href*="${q}"]`).isVisible(), `${id}: no ${q}`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id} scrolls sideways`);
      for (const u of await page.locator("a").evaluateAll((as) => as.map((a) => a.href.split("#")[0]))) if (u.startsWith(base)) seen.add(u);
      assert.ok(await page.locator(".pp__step--next").isVisible(), `${id}: no next project`);
    }
    for (const u of seen) assert.equal((await page.request.get(u)).status(), 200, u);
    if (context.isMobile) {
      await page.locator(".menu-toggle").click();
      assert.ok(await page.locator(".topbar a", { hasText: "Resume" }).isVisible(), "menu did not open");
    }
    assert.deepEqual(errors, []);
  }, {}, context);
}

await check("a broken link at any depth shows the site's own 404 page, styled and with a way back", async (page) => {
  const r = await page.goto(base + "p/no-such-project/deeper");
  assert.equal(r.status(), 404);
  assert.equal(await page.locator("h1").innerText(), "No station here");
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".topbar")).position), "sticky", "styles did not load");
  await page.locator(".sign__links a").first().click();
  await page.waitForSelector(".map");
});

await check("the page uses US spelling", async (page) => {
  await page.goto(base);
  await page.waitForTimeout(800);
  const text = await page.evaluate(async () => { const { projects } = await import("./js/data/projects.js"); return document.body.innerText + JSON.stringify(projects); });
  assert.deepEqual(text.match(/\b(colou?red|colour\w*|centre|labelled)\b/gi)?.filter((w) => /ou|re$|ll/i.test(w)) ?? [], []);
});

await check("the journey planner sits below the map, not over it", async (page) => {
  await page.goto(base);
  await page.waitForTimeout(800);
  const [m, f] = await page.evaluate(() => [".map", ".plan__form"].map((q) => document.querySelector(q).getBoundingClientRect().toJSON()));
  assert.ok(f.top >= m.bottom - 1, `planner top ${f.top} is above the map bottom ${m.bottom}`);
});

await check("nothing 3D loads before the toggle, and the 3D view fetches under 5 MB", async (page) => {
  const got = [];
  page.on("response", async (r) => { try { got.push([r.url(), (await r.body()).length]); } catch {} });
  await page.goto(base + "?debug");
  await page.waitForTimeout(1500);
  // The flat map shares the plain-math modules (layout, town, schedule); three.js and the scene builders must wait for the toggle.
  const early = got.filter(([u]) => /three|map3d\/(index|world|track|stations|trains|decor)\.js/.test(u));
  assert.equal(early.length, 0, `loaded early: ${early.map(([u]) => u).join(", ")}`);
  const start = got.length;
  await open3d(page);
  await page.waitForTimeout(1000);
  const bytes = got.slice(start).reduce((t, [, n]) => t + n, 0);
  assert.ok(bytes < 5 * 1024 * 1024, `3D view fetched ${(bytes / 1048576).toFixed(2)} MB`);
  console.log(`  3D view fetched ${(bytes / 1048576).toFixed(2)} MB (decoded)`);
});

await check("at tablet widths the map stays inside its box and off the legend", async (page) => {
  for (const width of [768, 1040]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base);
    await page.waitForTimeout(1200);
    const r = await page.evaluate(() => {
      const last = [...document.querySelectorAll(".legend__count")].at(-1), q = last.getBoundingClientRect();
      scrollTo(0, q.top + scrollY - 300);
      const b = last.getBoundingClientRect();
      return { clip: getComputedStyle(document.querySelector(".map")).overflow, top: last.contains(document.elementFromPoint(b.left + 5, b.top + b.height / 2)) };
    });
    assert.deepEqual(r, { clip: "hidden", top: true }, `at ${width}px`);
  }
});

await check("on a short laptop the whole line list shows without scrolling", async (page) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(base);
  await page.waitForSelector(".legend__line");
  await page.evaluate(() => document.fonts.ready);
  const bottom = await page.evaluate(() => document.querySelector(".legend__lines").getBoundingClientRect().bottom);
  assert.ok(bottom <= 768, `list ends at ${bottom}px`);
});

await check("project pictures load on their project pages", async (page, errors) => {
  for (const path of ["p/sorting-cell/", "p/nittany-motorsports/", "p/ground-station/"]) {
    await page.goto(base + path);
    await page.waitForSelector(".pp__shots img");
    await page.waitForFunction(() => [...document.querySelectorAll(".pp__shots img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 5000 });
  }
  assert.deepEqual(errors, []);
});

await check("trains redraw the map at most 30 times a second and stop once it is mostly scrolled away", async (page) => {
  await page.goto(base);
  await page.waitForTimeout(2500);
  const moves = () => page.evaluate(() => new Promise((done) => {
    const seen = new Set(), mo = new MutationObserver(() => seen.add(performance.now()));
    mo.observe(document.querySelector(".map"), { attributes: true, subtree: true, attributeFilter: ["transform"] });
    setTimeout(() => { mo.disconnect(); done(seen.size); }, 1000);
  }));
  const on = await moves();
  assert.ok(on >= 5 && on <= 33, `${on} redraws a second with the map on screen`);
  await page.evaluate(() => { const m = document.querySelector(".map").getBoundingClientRect(); scrollTo({ top: scrollY + m.top + m.height * 0.85, behavior: "instant" }); });
  await page.waitForTimeout(300);
  assert.equal(await moves(), 0, "trains still moving with 15% of the map showing");
});

await check("without a GPU the page drops the scrolling backdrop and endless decoration", async (page) => {
  await page.goto(base);
  await page.waitForSelector(".legend__line");
  const names = await page.evaluate(() => [".backdrop svg", ".offmap__mark"].map((q) => getComputedStyle(document.querySelector(q)).animationName));
  assert.deepEqual(names, ["none", "none"]);
}, { args: ["--disable-gpu"] });

await check("pressing a toolbox name lists the projects that use it, and pressing again closes the list", async (page, errors) => {
  await page.goto(base);
  const btn = page.locator(".strip__items button", { hasText: /^CAN$/ }), proof = page.locator("#proof-embedded");
  await btn.click();
  assert.deepEqual(await proof.locator("a").allInnerTexts(), ["Nittany Motorsports FSAE"]);
  await btn.click();
  assert.equal(await proof.isVisible(), false);
  await page.locator(".strip__items button", { hasText: /^RTOS internals$/ }).click();
  assert.equal(await proof.locator("a").getAttribute("href"), "https://vsntll.github.io/RTOS-Kernel-From-Scratch/");
  assert.deepEqual(errors, []);
});

await check("the timetable ends a few months after today and runs the last row up to it", async (page) => {
  await page.goto(base);
  await page.waitForSelector(".tt__now");
  const r = await page.evaluate(() => {
    const box = (q) => [...document.querySelectorAll(q)].at(-1).getBoundingClientRect();
    return { now: box(".tt__now").left, track: box(".tt__track").toJSON(), end: box(".tt__seg").right };
  });
  assert.ok((r.track.right - r.now) / r.track.width < 0.1, "empty space after Today");
  assert.ok(Math.abs(r.end - r.now) < 3, "the last row does not reach Today");
});

for (const [name, context] of [["a laptop", {}], ["a phone", { ...devices["iPhone SE"], defaultBrowserType: undefined }]]) {
  await check(`each role page opens its own resume and working project links on ${name}`, async (page, errors) => {
    for (const id of ["embedded", "hardware", "software"]) {
      await page.goto(`${base}${id}/`);
      const urls = await page.locator("a").evaluateAll((as) => as.map((a) => a.href.split("#")[0]));
      assert.deepEqual([...new Set(urls.filter((u) => u.endsWith(".pdf")))], [`${base}assets/resume-${id}.pdf`]);
      assert.equal(await page.locator(".start__card").count(), 3);
      assert.deepEqual(urls.filter((u) => /\/p\/(rtos-kernel|xvalue|xsnap)\//.test(u)), [], "links a project page instead of its live site");
      if (id === "embedded") assert.equal(await page.locator(".start__card", { hasText: "RTOS" }).getAttribute("href"), "https://vsntll.github.io/RTOS-Kernel-From-Scratch/");
      for (const u of new Set(urls)) if (u.startsWith(base)) assert.equal((await page.request.get(u)).status(), 200, u);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id} scrolls sideways`);
    }
    assert.deepEqual(errors, []);
  }, {}, context);
}

server.close();
for (const r of results) console.log(r.join("  "));
process.exit(results.every((r) => r[0] === "ok") ? 0 : 1);
