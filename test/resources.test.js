import assert from "node:assert/strict";
import { register } from "node:module";
import test from "node:test";

const registered = register(new URL("./email-hooks.js", import.meta.url));
if (registered && typeof registered.then === "function") await registered;

const { default: worker } = await import("../src/index.js");
const { loadSharedResources } = await import("../src/resources.js");

test("builders resources page stays on this domain and uses the shared list", async () => {
  const home = await worker.fetch(new Request("https://waltonbuildersnetwork.org/"));
  const homeHtml = await home.text();
  assert.match(homeHtml, /href="\/resources">Resources<\/a>/);
  assert.match(homeHtml, /href="#issues">Issues<\/a>/);
  assert.match(homeHtml, /href="\/our-why">Our Why<\/a>/);

  const page = await worker.fetch(new Request("https://waltonbuildersnetwork.org/resources"));
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /<title>Resources · Walton County Builders Network<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/waltonbuildersnetwork\.org\/resources">/);
  assert.match(html, /href="\/resources">Resources<\/a>/);
  assert.match(html, /Dan Curry/);
  assert.match(html, /class="copy-box"/);
  assert.match(html, /Dan Curry &lt;dan\.curry@mywaltonfl\.gov&gt;/);
  assert.match(html, /Tony Anderson &lt;tony\.anderson@mywaltonfl\.gov&gt;/);
  assert.match(html, /Meetings and agendas/);
  assert.match(html, /County budget/);
  assert.match(html, /Boards and committees/);
  assert.equal(html.includes("Coming later"), false);
  assert.equal(html.includes('id="coming-later"'), false);
  assert.equal(html.includes("HOA documents"), false);
  assert.equal(html.includes("County staff contacts"), false);
  assert.equal(/[\u2013\u2014]/.test(html), false);
  assert.equal(html.includes("https://waltonleaders.org/resources"), false);

  const sitemap = await worker.fetch(new Request("https://waltonbuildersnetwork.org/sitemap.xml"));
  assert.match(await sitemap.text(), /<loc>https:\/\/waltonbuildersnetwork\.org\/resources<\/loc>/);
});

test("an hour-old cached resources list is not used ahead of the live file", async () => {
  const previous = globalThis.caches;
  const stale = {
    kind: "walton-county-resources",
    commissioners: { people: [{ name: "Stale" }] },
    meetings: { types: [{ name: "BCC Public Workshop" }, { name: "Special Meeting for Executive Session" }] },
  };
  const fresh = {
    kind: "walton-county-resources",
    commissioners: { people: [{ name: "Dan Curry" }] },
    meetings: { types: [{ name: "Planning Commission" }] },
  };
  let matched = false;
  globalThis.caches = {
    default: {
      async match() {
        matched = true;
        return new Response(JSON.stringify(stale), {
          headers: { "Cache-Control": "public, max-age=3600", "Content-Type": "application/json" },
        });
      },
      async put() {
        throw new Error("the shared list must not be stored for an hour");
      },
    },
  };
  try {
    const data = await loadSharedResources(async () => new Response(JSON.stringify(fresh), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }));
    const names = data.meetings.types.map((type) => type.name);
    assert.equal(matched, false);
    assert.equal(names.includes("BCC Public Workshop"), false);
    assert.equal(names.includes("Special Meeting for Executive Session"), false);
    assert.equal(names.includes("Planning Commission"), true);
  } finally {
    if (previous === undefined) delete globalThis.caches;
    else globalThis.caches = previous;
  }
});
