export const WHY_TITLE = "The people who build, improve, sell, and maintain Walton County deserve a voice in the decisions shaping its future.";
export const WHY_DOCUMENT_TITLE = "Our Why · Walton County Builders Network";
export const WHY_DESCRIPTION = WHY_TITLE;
export const WHY_CANONICAL = "https://waltonbuildersnetwork.org/our-why";
export const WHY_EYEBROW = "OUR WHY";

export const WHY_ARTICLE_MARKDOWN = [
  `# ${WHY_TITLE}`,
  "",
  "## You Can't Build a Strong Community Without the People Who Build It",
  "",
  "Look around Walton County.",
  "",
  "Our homes, neighborhoods, restaurants, offices, hotels, schools, and businesses exist because of the work of countless professionals.",
  "",
  "Builders. Contractors. Electricians. Plumbers. Roofers. Engineers. Architects. Developers. Real estate professionals. Suppliers. Property managers. Skilled tradespeople.",
  "",
  "These industries create jobs, support families, contribute tax revenue, and help shape the communities where we live and work.",
  "",
  "Yet the very people who make these investments and improvements possible can find themselves facing an increasingly complicated environment of regulations, permitting requirements, inspections, fees, and restrictions.",
  "",
  "And often, those affected are among the last to know when changes are being considered.",
  "",
  "## Why This Network Was Created",
  "",
  "Walton County's construction and real estate industries face challenges that are different from those of many other businesses.",
  "",
  "A small change to a setback requirement can affect whether a property can be developed.",
  "",
  "A new permitting procedure can add weeks or months to a project.",
  "",
  "A change in land-use policy can affect property values, housing availability, and the financial feasibility of an investment.",
  "",
  "Additional fees and regulatory requirements can increase construction costs, which are ultimately reflected in the prices paid by homeowners, buyers, and businesses.",
  "",
  "Some regulations serve important public purposes. Others may create unnecessary burdens or unintended consequences.",
  "",
  "Our goal is to make sure the people who understand these industries have an opportunity to participate before decisions are made.",
  "",
  "We believe good public policy benefits from the practical experience of those who work with these rules every day.",
  "",
  "## Responsible Growth Requires Real Conversations",
  "",
  "Walton County is a remarkable place, and protecting its natural resources, infrastructure, and quality of life matters.",
  "",
  "We believe responsible development and community preservation should be part of the same conversation.",
  "",
  "Development decisions involve real trade-offs. Infrastructure capacity, housing needs, environmental protection, property rights, economic growth, and neighborhood concerns all deserve thoughtful consideration.",
  "",
  "The people who build and maintain our communities can contribute valuable knowledge to those discussions.",
  "",
  "Yet public conversations about development can sometimes become so contentious that constructive solutions get overlooked.",
  "",
  "We want to change that dynamic.",
  "",
  "We believe the answer is more informed participation, better communication, and practical solutions, not more division.",
  "",
  "## Why Our Organizers Are Remaining Behind the Scenes",
  "",
  "We've been asked why the people organizing this network aren't publicly identifying themselves.",
  "",
  "It's a fair question, and we want to explain our reasoning.",
  "",
  "Development and real estate issues can generate strong emotions in Walton County.",
  "",
  "People often disagree about growth, construction, zoning, property rights, and the future of their neighborhoods.",
  "",
  "Unfortunately, those disagreements sometimes become personal.",
  "",
  "Many professionals in our industry work directly with local government through permits, inspections, approvals, and regulatory processes. They also maintain relationships with customers, neighbors, and other businesses.",
  "",
  "Not everyone is comfortable becoming a public face of an organization addressing controversial industry issues.",
  "",
  "For that reason, our organizers have chosen to remain anonymous for now.",
  "",
  "This isn't about avoiding difficult conversations. It's about keeping the conversation focused on the issues rather than the individuals involved.",
  "",
  "We're not here to attack people online, argue in Facebook groups, or create unnecessary controversy.",
  "",
  "We're here to encourage informed discussions, connect industry professionals, and help communicate their concerns to the people making important decisions.",
  "",
  "We understand that trust must be earned through our actions, accuracy, and responsible communication.",
  "",
  "## What We Want to Accomplish",
  "",
  "We want to help create a better environment for everyone involved in Walton County's construction and real estate industries.",
  "",
  "That means working toward:",
  "",
  "- Fair, reasonable, and consistently applied regulations.",
  "- More predictable and efficient permitting processes.",
  "- Respect for private property rights.",
  "- Responsible development supported by appropriate infrastructure.",
  "- Transparent and accountable government decision-making.",
  "- Better communication between industry professionals and county officials.",
  "- Opportunities for stakeholders to review and provide input on proposed policy changes.",
  "",
  "We don't expect every member to agree on every issue.",
  "",
  "Builders, real estate agents, contractors, developers, and property owners may have different perspectives.",
  "",
  "But they share a common interest in a fair and workable environment where people can build, invest, improve property, and serve the community.",
  "",
  "## Our Commitment to Walton County",
  "",
  "We aren't interested in growth at any cost.",
  "",
  "We are interested in responsible growth, reasonable rules, property rights, economic opportunity, and decisions informed by real-world experience.",
  "",
  "We believe Walton County can protect what makes it special while also respecting the people who help build and maintain it.",
  "",
  "You can care deeply about Walton County and still believe that responsible development is essential to its future.",
  "",
  "That's why we're here.",
].join("\n");

export const WHY_CTA_HEADING = "GET INVOLVED";
export const WHY_CTA_PARAGRAPHS = [
  "Whether you're a general contractor, real estate professional, developer, engineer, architect, tradesperson, supplier, or business owner connected to the industry, your perspective matters.",
  "Join Walton County Builders Network and help ensure the people who build, improve, sell, and maintain our community have a meaningful voice in its future.",
];
export const WHY_CTA_TAGLINE = "Building a Better Walton County Together.";
export const WHY_CTA_BUTTON = "Join Walton County Builders Network";

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function inlineMarkdown(raw) {
  const pattern = /(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)/g;
  const parts = [];
  let last = 0;
  for (const match of raw.matchAll(pattern)) {
    parts.push(escapeHtml(raw.slice(last, match.index)));
    const token = match[0];
    if (token.startsWith("**")) {
      parts.push(`<strong>${escapeHtml(token.slice(2, -2))}</strong>`);
    } else {
      parts.push(`<em>${escapeHtml(token.slice(1, -1))}</em>`);
    }
    last = match.index + token.length;
  }
  parts.push(escapeHtml(raw.slice(last)));
  return parts.join("");
}

export function renderMarkdown(source) {
  const lines = String(source ?? "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let paragraph = [];
  const flush = () => {
    if (!paragraph.length) return;
    out.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
    paragraph = [];
  };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      flush();
      i += 1;
      continue;
    }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flush();
      const level = heading[1].length;
      out.push(`<h${level}>${inlineMarkdown(heading[2].trim())}</h${level}>`);
      i += 1;
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      flush();
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(`<li>${inlineMarkdown(lines[i].replace(/^[-*]\s+/, ""))}</li>`);
        i += 1;
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue;
    }
    paragraph.push(line.trim());
    i += 1;
  }
  flush();
  return out.join("\n");
}

export function emphasizePullQuotes(html) {
  return String(html ?? "").replace(
    /<p><strong>([^<]+)<\/strong><\/p>/g,
    '<p class="pull-quote"><strong>$1</strong></p>',
  );
}

export function renderWhyArticleBody(markdown = WHY_ARTICLE_MARKDOWN) {
  return emphasizePullQuotes(renderMarkdown(markdown));
}

export function renderWhyCta() {
  const paragraphs = WHY_CTA_PARAGRAPHS.map((line) => `<p>${escapeHtml(line)}</p>`).join("\n          ");
  return `<div class="article-cta-block">
          <h2>${escapeHtml(WHY_CTA_HEADING)}</h2>
          ${paragraphs}
          <p class="cta-tagline"><strong>${escapeHtml(WHY_CTA_TAGLINE)}</strong></p>
          <p class="article-cta"><a class="button" href="/join">${escapeHtml(WHY_CTA_BUTTON)}</a></p>
        </div>`;
}

const ARTICLE_CSS = `
      .article-copy > .eyebrow {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.16em;
        line-height: 1.5;
        text-transform: uppercase;
      }
      .article-copy > .eyebrow::before {
        content: "";
        display: inline-block;
        width: 28px;
        height: 2px;
        margin-right: 12px;
        background: var(--gold);
        vertical-align: middle;
      }
      .article-copy .prose h1 {
        line-height: 1.08;
        text-wrap: balance;
        overflow-wrap: break-word;
      }
      .article-copy .prose h2 {
        margin: 36px 0 16px;
        font-size: 28px;
        line-height: 1.2;
        text-wrap: balance;
        overflow-wrap: break-word;
      }
      .article-copy .prose p {
        margin: 0 0 18px;
        font-size: 17px;
        line-height: 1.6;
      }
      .article-copy .prose p:last-child { margin-bottom: 0; }
      .article-copy .prose .pull-quote {
        margin: 28px 0;
        padding: 2px 0 2px 18px;
        border-left: 3px solid var(--gold);
        font-size: 1.06em;
        line-height: 1.45;
      }
      .article-copy .prose ul {
        margin: 0 0 22px;
        padding: 0 0 0 1.2em;
      }
      .article-copy .prose li {
        margin: 0 0 10px;
        font-size: 17px;
        line-height: 1.6;
      }
      .article-copy .prose em {
        font-family: "Cormorant Garamond", Georgia, serif;
        font-style: italic;
        font-weight: 500;
        font-synthesis: style;
        font-size: 1.2em;
        letter-spacing: 0.01em;
      }
      .article-copy .prose a {
        text-decoration: underline;
        text-decoration-color: var(--gold);
        text-decoration-thickness: 2px;
        text-underline-offset: 3px;
      }
      .article-cta-block {
        margin-top: 44px;
        padding-top: 32px;
        border-top: 2px solid var(--gold);
      }
      .article-cta-block h2 {
        margin: 0 0 16px;
        font-size: 28px;
        letter-spacing: 0.04em;
      }
      .article-cta-block .cta-tagline {
        margin: 8px 0 0;
        font-size: 1.05em;
      }
      .article-cta { margin: 28px 0 0; }
      @media (min-width: 880px) {
        .article-copy .prose p,
        .article-copy .prose li { font-size: 19px; }
        .article-copy .prose h2,
        .article-cta-block h2 { font-size: 32px; }
      }
      @media (min-width: 1120px) {
        .article-copy > .eyebrow {
          font-size: 12px;
          letter-spacing: 0.2em;
        }
        .article-copy > .eyebrow::before {
          width: 34px;
          margin-right: 15px;
        }
      }
      @media (max-width: 380px) {
        .article-copy .prose h1 { font-size: 32px; }
      }
      @media (max-width: 360px) {
        .article-copy .prose h1 { font-size: 28px; }
        .article-copy .prose h2,
        .article-cta-block h2 { font-size: 24px; }
        .article-copy .prose p,
        .article-copy .prose li { font-size: 16px; }
      }
`;

function count(haystack, needle) {
  return haystack.split(needle).length - 1;
}

export function renderWhyWeExistPage(joinHtml) {
  const joinTitle = "Request membership · Walton County Builders Network";
  const joinDescription =
    "Request membership in the Walton County Builders Network. Membership is free and applications are reviewed before anyone is added.";
  let page = String(joinHtml ?? "");
  if (count(page, joinTitle) !== 3) throw new Error("join title shell changed");
  if (count(page, joinDescription) !== 3) throw new Error("join description shell changed");
  if (count(page, "https://waltonbuildersnetwork.org/join") !== 2) throw new Error("join canonical shell changed");
  if (count(page, 'href="#apply"') !== 1) throw new Error("join skip link changed");
  if (count(page, '<main id="apply">') !== 1) throw new Error("join main changed");
  if (count(page, "</style>") !== 1) throw new Error("join style shell changed");

  const body = renderWhyArticleBody();
  if (!body.includes("<h1>")) throw new Error("article title missing");
  if (body.includes("www.waltonbuildersnetwork.org")) throw new Error("redundant site url should be omitted");
  if (/[\u2014\u2013]/.test(body) || /[\u2014\u2013]/.test(WHY_TITLE) || /[\u2014\u2013]/.test(WHY_DESCRIPTION) || /[\u2014\u2013]/.test(WHY_DOCUMENT_TITLE)) {
    throw new Error("article copy contains an em or en dash");
  }

  const main = `<main id="our-why">
      <article class="container apply">
        <div class="apply-copy article-copy">
          <p class="eyebrow">${WHY_EYEBROW}</p>
          <div class="prose">
            ${body}
          </div>
          ${renderWhyCta()}
        </div>
      </article>
    </main>`;

  page = page.split(joinTitle).join(escapeHtml(WHY_DOCUMENT_TITLE));
  page = page.split(joinDescription).join(escapeHtml(WHY_DESCRIPTION));
  page = page.split("https://waltonbuildersnetwork.org/join").join(WHY_CANONICAL);
  page = page.replace(/<main id="apply">[\s\S]*?<\/main>/, main);
  page = page.replace('href="#apply"', 'href="#our-why"');
  page = page.replace("</style>", `${ARTICLE_CSS}    </style>`);
  return page;
}
