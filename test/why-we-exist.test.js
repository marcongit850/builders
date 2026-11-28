import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";
import test from "node:test";
import {
  renderMarkdown,
  renderWhyArticleBody,
  renderWhyWeExistPage,
  WHY_CANONICAL,
  WHY_DESCRIPTION,
  WHY_DOCUMENT_TITLE,
  WHY_TITLE,
} from "../src/why-we-exist.js";

const registered = register(new URL("./email-hooks.js", import.meta.url));
if (registered && typeof registered.then === "function") await registered;

const { default: worker } = await import("../src/index.js");

const source = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");
const CSP =
  "default-src 'none'; script-src 'self' 'unsafe-inline' https://*.googletagmanager.com https://*.google-analytics.com https://connect.facebook.net; img-src 'self' https://*.google-analytics.com https://*.googletagmanager.com https://www.facebook.com; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.facebook.com https://connect.facebook.net; form-action 'self'; base-uri 'none'";

function readStringConst(name) {
  const token = `const ${name} = "`;
  const start = source.indexOf(token);
  assert.notEqual(start, -1, name);
  let i = start + token.length;
  let out = "";
  while (i < source.length) {
    const ch = source[i];
    if (ch === "\\") {
      const next = source[i + 1];
      if (next === "n") out += "\n";
      else if (next === "r") out += "\r";
      else if (next === '"') out += '"';
      else if (next === "\\") out += "\\";
      else throw new Error(`unexpected escape \\${next} in ${name}`);
      i += 2;
      continue;
    }
    if (ch === '"') return out;
    out += ch;
    i += 1;
  }
  throw new Error(`unterminated ${name}`);
}

function sliceBetween(html, startMark, endMark) {
  const start = html.indexOf(startMark);
  assert.notEqual(start, -1, startMark);
  const end = html.indexOf(endMark, start);
  assert.notEqual(end, -1, endMark);
  return html.slice(start, end);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function paragraphs(html) {
  return [...html.matchAll(/<p(?: class="[^"]*")?>([\s\S]*?)<\/p>/g)].map((match) =>
    match[1]
      .replace(/<[^>]+>/g, "")
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
  );
}

const HOME = readStringConst("HOME");
const JOIN = readStringConst("JOIN");
const page = renderWhyWeExistPage(JOIN);
const article = renderWhyArticleBody();


const HOME_PARAGRAPHS = [
  "Look around Walton County.",
  "Our homes, neighborhoods, restaurants, offices, hotels, schools, and businesses exist because of the work of countless professionals.",
  "And often, those affected are among the last to know when changes are being considered.",
];

test("homepage places Our Why after the hero and before Our Shared Purpose", () => {
  const hero = HOME.indexOf('class="container hero"');
  const section = HOME.indexOf('<section class="why-exist" id="our-why" aria-labelledby="why-exist-heading">');
  const purpose = HOME.indexOf('<section class="purpose" id="about">');
  assert.ok(hero < section && section < purpose);
  assert.equal(HOME.indexOf('class="why-exist"'), HOME.lastIndexOf('class="why-exist"'));
  const block = sliceBetween(HOME, '<section class="why-exist"', '<section class="purpose"');
  assert.equal(block.includes('class="eyebrow">OUR WHY</p>'), true);
  assert.match(block, /<h2 id="why-exist-heading">The people who build, improve, sell, and maintain Walton County deserve a voice in the decisions shaping its future\.<\/h2>/);
  assert.deepEqual(paragraphs(block).filter((item) => item !== "OUR WHY"), HOME_PARAGRAPHS);
  assert.match(block, /<a class="button" href="\/our-why">Read Our Why <span aria-hidden="true">→<\/span><\/a>/);
  assert.equal(/[\u2014\u2013]/.test(block), false);
});

test("our why is a public article with the site chrome, meta tags, and exact copy", () => {
  assert.equal(page.includes("<header"), true);
  assert.equal(page.includes("<footer"), true);
  assert.equal(
    sliceBetween(page, "<header", "</header>"),
    sliceBetween(JOIN, "<header", "</header>")
  );
  assert.match(page, /<a class="skip-link" href="#our-why">/);
  assert.match(page, /<title>Our Why · Walton County Builders Network<\/title>/);
  assert.match(page, new RegExp(`<meta name="description" content="${escapeRegExp(WHY_DESCRIPTION)}">`));
  assert.match(page, /<meta name="robots" content="index, follow">/);
  assert.match(page, /<link rel="canonical" href="https:\/\/waltonbuildersnetwork\.org\/our-why">/);
  assert.match(page, /<meta property="og:title" content="Our Why · Walton County Builders Network">/);
  assert.match(page, /<meta property="og:url" content="https:\/\/waltonbuildersnetwork\.org\/our-why">/);
  assert.match(page, /<meta name="twitter:title" content="Our Why · Walton County Builders Network">/);
  assert.equal(page.split("<h1>").length - 1, 1);
  assert.match(page, new RegExp(`<h1>${escapeRegExp(WHY_TITLE)}</h1>`));
  assert.match(article, /<h2>You Can&#39;t Build a Strong Community Without the People Who Build It<\/h2>/);
  assert.match(article, /<h2>What We Want to Accomplish<\/h2>/);
  assert.match(article, /<ul>/);
  assert.match(article, /<li>Fair, reasonable, and consistently applied regulations\.<\/li>/);
  assert.match(article, /<li>Opportunities for stakeholders to review and provide input on proposed policy changes\.<\/li>/);
  assert.match(page, /<h2>GET INVOLVED<\/h2>/);
  assert.match(page, /<p class="cta-tagline"><strong>Building a Better Walton County Together\.<\/strong><\/p>/);
  assert.match(page, /<a class="button" href="\/join">Join Walton County Builders Network<\/a>/);
  assert.equal(page.includes("www.waltonbuildersnetwork.org"), false);
  assert.equal(page.includes("fbq"), false);
  assert.ok(page.includes("G-2GMYW45HSD"));
  assert.equal(/[\u2014\u2013]/.test(page), false);
  assert.equal(WHY_CANONICAL, "https://waltonbuildersnetwork.org/our-why");
  assert.equal(WHY_DOCUMENT_TITLE, "Our Why · Walton County Builders Network");
  assert.equal(WHY_DESCRIPTION, WHY_TITLE);
});

test("markdown renders an h1, lists, bold, and italic, and escapes html", () => {
  const html = renderMarkdown("# A title\n\n**Bold** and *italic*\n\n- One item\n- Two item\n");
  assert.match(html, /<h1>A title<\/h1>/);
  assert.match(html, /<strong>Bold<\/strong>/);
  assert.match(html, /<em>italic<\/em>/);
  assert.match(html, /<ul><li>One item<\/li><li>Two item<\/li><\/ul>/);
  const unsafe = renderWhyArticleBody('See <script>alert(1)</script> & "quotes"\n');
  assert.equal(unsafe.includes("<script>"), false);
  assert.match(unsafe, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(unsafe, /&amp;/);
  assert.match(unsafe, /&quot;quotes&quot;/);
});

test("the public route, sitemap, and content security policy include the article without new hosts", async () => {
  assert.match(source, /if \(path === "\/our-why" \|\| path === "\/our-why\.html"\) return html\(request\.method === "HEAD" \? null : WHY_WE_EXIST\);/);
  assert.match(source, /if \(path === "\/why-we-exist" \|\| path === "\/why-we-exist\.html"\) \{/);
  assert.equal(source.split("Content-Security-Policy").length - 1, 1);
  assert.ok(source.includes(`"Content-Security-Policy": "${CSP}"`));

  const response = await worker.fetch(new Request("https://waltonbuildersnetwork.org/our-why"));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.equal(response.headers.get("content-security-policy"), CSP);
  const html = await response.text();
  assert.match(html, /<h1>The people who build, improve, sell, and maintain Walton County deserve a voice in the decisions shaping its future\.<\/h1>/);
  assert.match(html, /href="\/"/);
  assert.match(html, /waltonbuildersnetwork\.org/);
  assert.match(html, /<a class="button" href="\/join">Join Walton County Builders Network<\/a>/);
  assert.match(html, /<button type="button" class="nav-toggle"/);
  assert.equal(html.includes("fbq"), false);

  const head = await worker.fetch(new Request("https://waltonbuildersnetwork.org/our-why", { method: "HEAD" }));
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
  assert.equal(head.headers.get("content-security-policy"), CSP);

  const slash = await worker.fetch(new Request("https://waltonbuildersnetwork.org/our-why/"));
  assert.equal(slash.status, 301);
  assert.equal(slash.headers.get("location"), "https://waltonbuildersnetwork.org/our-why");

  const legacy = await worker.fetch(new Request("https://waltonbuildersnetwork.org/why-we-exist"));
  assert.equal(legacy.status, 301);
  assert.equal(legacy.headers.get("location"), "https://waltonbuildersnetwork.org/our-why");

  const legacyHtml = await worker.fetch(new Request("https://waltonbuildersnetwork.org/why-we-exist.html"));
  assert.equal(legacyHtml.status, 301);
  assert.equal(legacyHtml.headers.get("location"), "https://waltonbuildersnetwork.org/our-why");

  const sitemap = await worker.fetch(new Request("https://waltonbuildersnetwork.org/sitemap.xml"));
  assert.equal(sitemap.status, 200);
  const xml = await sitemap.text();
  assert.match(xml, /<loc>https:\/\/waltonbuildersnetwork\.org\/our-why<\/loc>/);
  assert.equal(xml.includes("/why-we-exist"), false);

  const home = await worker.fetch(new Request("https://waltonbuildersnetwork.org/"));
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.match(homeHtml, /href="\/our-why">Our Why<\/a>/);
  assert.match(homeHtml, /Read Our Why <span aria-hidden="true">→<\/span>/);
});

test("loopback http is served without a https redirect", async () => {
  const response = await worker.fetch(new Request("http://127.0.0.1/our-why"));
  assert.equal(response.status, 200);
  assert.equal(await response.text().then((html) => html.includes("Our Why")), true);
});

test("non-loopback http still redirects to https", async () => {
  const response = await worker.fetch(new Request("http://waltonbuildersnetwork.org/our-why"));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("Location"), "https://waltonbuildersnetwork.org/our-why");
});
