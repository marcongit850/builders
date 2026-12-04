import assert from "node:assert/strict";
import { register } from "node:module";
import test from "node:test";

const registered = register(new URL("./email-hooks.js", import.meta.url));
if (registered && typeof registered.then === "function") await registered;

const { default: worker } = await import("../src/index.js");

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
