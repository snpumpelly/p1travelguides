import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { contactEmail, domain, prices } from "../site.config.mjs";

const dist = new URL("../dist/", import.meta.url);
const failures = [];

function fail(message) {
  failures.push(message);
}

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

const htmlFiles = walk(dist.pathname).filter((file) => file.endsWith(".html"));
if (htmlFiles.length < 10) fail(`Expected a full static build, found ${htmlFiles.length} HTML files.`);

const titles = new Map();
const descriptions = new Map();

function attr(html, pattern) {
  const match = html.match(pattern);
  return match ? match[1].trim() : "";
}

function jsonLdBlocks(html) {
  const blocks = [];
  const pattern = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  for (const match of html.matchAll(pattern)) {
    try {
      blocks.push(JSON.parse(match[1]));
    } catch (error) {
      fail(`JSON-LD did not parse in ${match.index}: ${error.message}`);
    }
  }
  return blocks;
}

function typesOf(node, found = new Set()) {
  if (!node || typeof node !== "object") return found;
  if (Array.isArray(node)) {
    for (const item of node) typesOf(item, found);
    return found;
  }
  const type = node["@type"];
  if (typeof type === "string") found.add(type);
  if (Array.isArray(type)) for (const item of type) found.add(item);
  for (const value of Object.values(node)) typesOf(value, found);
  return found;
}

const purchasable = new Set([
  "guides/americans-to-le-mans/index.html",
  "guides/after-le-mans-provence-and-the-riviera/index.html",
  "guides/le-mans-and-riviera/index.html",
  "guides/provence-and-the-riviera/index.html",
  "guides/petit-le-mans/index.html",
  "guides/italy-florence-tuscany-coast/index.html",
  "guides/maui-travel-guide/index.html",
  "guides/phoenix-travel-guide/index.html",
]);

// Static alias pages copied from public/. They are not full site pages.
const redirects = new Map([
  ["daytona-rolex-24/index.html", `https://${domain}/guides/rolex-24-at-daytona/`],
  ["guides/le-mans/index.html", `https://${domain}/guides/americans-to-le-mans/`],
  ["guides/le-man/index.html", `https://${domain}/guides/americans-to-le-mans/`],
  ["guide/index.html", `https://${domain}/guides/`],
  ["guides/provence-riviera/index.html", `https://${domain}/guides/provence-and-the-riviera/`],
  ["guides/rolex-24-daytona/index.html", `https://${domain}/guides/rolex-24-at-daytona/`],
  ["guides/maui-travel-guid/index.html", `https://${domain}/guides/maui-travel-guide/`],
]);
const aliasSitemapPaths = [
  "/daytona-rolex-24",
  "/guides/le-mans/",
  "/guides/le-man/",
  "/guide/",
  "/guides/provence-riviera/",
  "/guides/rolex-24-daytona/",
  "/guides/maui-travel-guid/",
];

function checkRedirect(rel, html, target) {
  const refresh = attr(html, /http-equiv="refresh" content="([^"]*)"/i);
  const canonical = attr(html, /<link rel="canonical" href="([^"]+)"/);
  if (refresh !== `0; url=${target}`) fail(`${rel} refresh target is ${refresh || "missing"}`);
  if (canonical !== target) fail(`${rel} canonical is ${canonical || "missing"}`);
  if (!html.includes(`location.replace("${target}")`)) fail(`${rel} is missing location.replace`);
  if (!html.includes(`href="${target}"`)) fail(`${rel} is missing a fallback link`);
  const pathname = new URL(target).pathname.replace(/^\/+|\/+$/g, "");
  try {
    statSync(join(dist.pathname, pathname, "index.html"));
  } catch {
    fail(`${rel} redirects to missing ${target}`);
  }
  if (/<form[\s>]/i.test(html)) fail(`${rel} still has a form`);
  if (/type="email"|signup-off|signup-on|buttondown|mailerlite|convertkit|leave an email|email me when|get notified/i.test(html)) {
    fail(`${rel} still collects email or invites a signup`);
  }
  if (/TODO-|gumroad\.com/i.test(html)) fail(`${rel} publishes a Gumroad or TODO checkout URL`);
}

for (const file of htmlFiles) {
  const rel = relative(dist.pathname, file);
  const html = readFileSync(file, "utf8");
  if (redirects.has(rel)) {
    checkRedirect(rel, html, redirects.get(rel));
    continue;
  }
  const title = attr(html, /<title>([^<]*)<\/title>/);
  const description = attr(html, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(html, /<link rel="canonical" href="([^"]+)"/);
  const ogTitle = attr(html, /<meta property="og:title" content="([^"]*)"/);
  const ogImage = attr(html, /<meta property="og:image" content="([^"]+)"/);
  const twitter = attr(html, /<meta name="twitter:card" content="([^"]*)"/);

  if (!title) fail(`${rel} is missing a title`);
  if (!description) fail(`${rel} is missing a meta description`);
  if (titles.has(title)) fail(`Duplicate title "${title}" on ${rel} and ${titles.get(title)}`);
  else titles.set(title, rel);
  if (descriptions.has(description) && rel !== "404.html") {
    fail(`Duplicate description on ${rel} and ${descriptions.get(description)}`);
  } else descriptions.set(description, rel);
  if (!canonical.startsWith(`https://${domain}`)) fail(`${rel} canonical is ${canonical || "missing"}`);
  if (!ogTitle || !ogImage.startsWith(`https://${domain}`)) fail(`${rel} is missing Open Graph title or image`);
  if (twitter !== "summary_large_image") fail(`${rel} twitter card is ${twitter || "missing"}`);
  const checkoutFor = {
    "guides/americans-to-le-mans/index.html": "https://traveler81.gumroad.com/l/le-mans",
    "guides/after-le-mans-provence-and-the-riviera/index.html": "https://traveler81.gumroad.com/l/riviera-addon",
    "guides/le-mans-and-riviera/index.html": "https://traveler81.gumroad.com/l/le-mans-riviera-bundle",
    "guides/provence-and-the-riviera/index.html": "https://traveler81.gumroad.com/l/provence-riviera",
    "guides/rolex-24-at-daytona/index.html": "https://traveler81.gumroad.com/l/daytona-rolex-24-guide",
    "guides/petit-le-mans/index.html": "https://traveler81.gumroad.com/l/petit-le-mans-road-atlanta",
    "guides/italy-florence-tuscany-coast/index.html":
      "https://traveler81.gumroad.com/l/italy-florence-tuscany-coast",
    "guides/maui-travel-guide/index.html": "https://traveler81.gumroad.com/l/maui-travel-guide",
    "guides/phoenix-travel-guide/index.html": "https://traveler81.gumroad.com/l/phoenix-travel-guide",
  };
  const expectedCheckout = checkoutFor[rel];
  let checkoutRest = html.split("https://gumroad.com/js/gumroad.js").join("");
  for (const url of Object.values(checkoutFor)) checkoutRest = checkoutRest.split(url).join("");
  if (expectedCheckout) {
    if (!html.includes(`href="${expectedCheckout}"`)) fail(`${rel} buy link is missing`);
    if (/TODO-|gumroad\.com/i.test(checkoutRest)) fail(`${rel} publishes another checkout URL`);
  } else if (/TODO-|gumroad\.com/i.test(html)) {
    fail(`${rel} publishes a Gumroad or TODO checkout URL`);
  }
  if (/data-netlify|netlify-honeypot/i.test(html)) fail(`${rel} still uses Netlify Forms`);
  if (/aggregateRating|reviewCount|"@type":"Review"/i.test(html)) fail(`${rel} includes a rating or review`);

  const blocks = jsonLdBlocks(html);
  const types = new Set();
  for (const block of blocks) typesOf(block, types);
  if (rel !== "404.html" && !types.has("Organization")) fail(`${rel} is missing Organization JSON-LD`);
  if (rel === "index.html" && !types.has("WebSite")) fail("Home is missing WebSite JSON-LD");
  if (rel.startsWith("articles/") && rel !== "articles/index.html" && !types.has("Article")) {
    fail(`${rel} is missing Article JSON-LD`);
  }
  if (rel !== "index.html" && rel !== "404.html" && !types.has("BreadcrumbList")) {
    fail(`${rel} is missing BreadcrumbList JSON-LD`);
  }
  if (html.includes('class="faq"') && !types.has("FAQPage")) fail(`${rel} has an FAQ and no FAQPage schema`);

  if (purchasable.has(rel) || rel === "guides/rolex-24-at-daytona/index.html") {
    if (!types.has("Product") || !types.has("Offer")) fail(`${rel} is missing Product and Offer schema`);
    if (!types.has("MerchantReturnPolicy")) fail(`${rel} is missing MerchantReturnPolicy schema`);
    if (!types.has("OfferShippingDetails")) fail(`${rel} is missing OfferShippingDetails schema`);
    if (!html.includes('"hasMerchantReturnPolicy"')) fail(`${rel} Offer is missing hasMerchantReturnPolicy`);
    if (!html.includes('"applicableCountry":"US"')) fail(`${rel} return policy should apply to US`);
    if (!html.includes('"returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow"')) {
      fail(`${rel} return policy should use a finite return window`);
    }
    if (!html.includes('"merchantReturnDays":2')) fail(`${rel} return policy should be the 48-hour window`);
    if (!html.includes('"returnFees":"https://schema.org/FreeReturn"')) fail(`${rel} return policy should be a free return`);
    if (!html.includes(`"merchantReturnLink":"https://${domain}/terms/"`)) {
      fail(`${rel} return policy should link to the terms page`);
    }
    if (!html.includes('"shippingDetails"')) fail(`${rel} Offer is missing shippingDetails`);
    if (!html.includes('"shippingRate":{"@type":"MonetaryAmount","value":0')) {
      fail(`${rel} shipping rate should be 0`);
    }
    if (!html.includes('"addressCountry":"US"')) fail(`${rel} shipping destination should be US`);
    if (!html.includes('"handlingTime":{"@type":"QuantitativeValue","minValue":0,"maxValue":0,"unitCode":"DAY"}')) {
      fail(`${rel} handling time should be 0 days`);
    }
    if (!html.includes('"transitTime":{"@type":"QuantitativeValue","minValue":0,"maxValue":0,"unitCode":"DAY"}')) {
      fail(`${rel} transit time should be 0 days`);
    }
    if (!html.includes("https://schema.org/InStock")) fail(`${rel} should be InStock`);
    if (html.includes("https://schema.org/PreOrder")) fail(`${rel} should not stay PreOrder`);
    if (html.includes("buy-pending")) fail(`${rel} buy button should be a live checkout link`);
    if (/once that product link is connected|when Gumroad is connected|stays off and nothing is charged|stays disabled until then/i.test(html)) {
      fail(`${rel} still has pre-launch Gumroad FAQ copy`);
    }
  }
  if (rel === "guides/rolex-24-at-daytona/index.html" && !html.includes(`mailto:${contactEmail}`)) {
    fail("Daytona should invite questions by email");
  }
  if (rel === "guides/petit-le-mans/index.html" && !html.includes(`mailto:${contactEmail}`)) {
    fail("Petit Le Mans should invite questions by email");
  }
  if (rel === "guides/petit-le-mans/index.html" && !html.includes("LAUNCH5")) {
    fail("Petit Le Mans should mention the LAUNCH5 code");
  }
  if (/<form[\s>]/i.test(html)) fail(`${rel} still has a form`);
  if (/type="email"|signup-off|signup-on|buttondown|mailerlite|convertkit|leave an email|email me when|get notified/i.test(html)) {
    fail(`${rel} still collects email or invites a signup`);
  }
  if (
    ["contact/index.html", "privacy/index.html", "terms/index.html"].includes(rel) &&
    (/\b(draft|placeholder)\b/i.test(html) || !html.includes(`mailto:${contactEmail}`))
  ) {
    fail(`${rel} should name ${contactEmail} and drop draft or placeholder wording`);
  }
  if (rel === "terms/index.html") {
    if (/once checkout exists/i.test(html)) fail(`${rel} still says checkout does not exist yet`);
    if (!html.includes("Checkout is live on Gumroad.")) fail(`${rel} should say checkout is live on Gumroad`);
    if (!/48-hour satisfaction guarantee/i.test(html)) fail(`${rel} should keep the 48-hour refund policy`);
  }
  if (html.includes("buy-pending") && !html.includes("<button") ) {
    fail(`${rel} checkout placeholder is missing its disabled button`);
  }
  if (html.includes("buy-pending") && /<a[^>]+gumroad/i.test(html)) {
    fail(`${rel} disabled checkout still links out`);
  }

  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  for (const href of hrefs) {
    if (href.startsWith("mailto:") || href.startsWith("http") || href.startsWith("#")) continue;
    const path = href.split("#")[0].split("?")[0];
    if (!path.startsWith("/")) continue;
    const local = path.endsWith("/")
      ? join(dist.pathname, path, "index.html")
      : join(dist.pathname, path);
    try {
      statSync(local);
    } catch {
      fail(`${rel} links to missing ${href}`);
    }
  }
}

const expectedPrices = [
  ["guides/americans-to-le-mans/index.html", prices.leMans.amount],
  ["guides/after-le-mans-provence-and-the-riviera/index.html", prices.rivieraAddon.amount],
  ["guides/le-mans-and-riviera/index.html", prices.bundle.amount],
  ["guides/provence-and-the-riviera/index.html", prices.provence.amount],
  ["guides/rolex-24-at-daytona/index.html", prices.daytona.amount],
  ["guides/petit-le-mans/index.html", prices.petitLeMans.amount],
  ["guides/italy-florence-tuscany-coast/index.html", prices.italy.amount],
  ["guides/maui-travel-guide/index.html", prices.maui.amount],
  ["guides/phoenix-travel-guide/index.html", prices.phoenix.amount],
];
for (const [rel, amount] of expectedPrices) {
  const html = readFileSync(join(dist.pathname, rel), "utf8");
  if (!html.includes(`$${amount}`)) fail(`${rel} does not show $${amount}`);
  if (!html.includes(`"price":"${amount.toFixed(2)}"`)) fail(`${rel} JSON-LD price is not ${amount.toFixed(2)}`);
}

const cname = readFileSync(new URL("CNAME", dist), "utf8").trim();
if (cname !== domain) fail(`dist/CNAME is "${cname}", expected ${domain}`);

const robots = readFileSync(new URL("robots.txt", dist), "utf8");
if (!robots.includes(`https://${domain}/sitemap-index.xml`)) fail("robots.txt does not point at the sitemap");
statSync(new URL("sitemap-index.xml", dist));
for (const file of walk(dist.pathname).filter((item) => item.endsWith(".xml"))) {
  const xml = readFileSync(file, "utf8");
  for (const alias of aliasSitemapPaths) {
    const listed = alias === "/guides/maui-travel-guid/"
      ? /maui-travel-guid(?!e)/.test(xml)
      : xml.includes(alias);
    if (listed) fail(`${relative(dist.pathname, file)} lists the alias ${alias}`);
  }
}
const rss = readFileSync(new URL("rss.xml", dist), "utf8");
if (!rss.includes("<item>")) fail("RSS feed has no items");

const italyPath = "/guides/italy-florence-tuscany-coast/";
const italyLoc = `https://${domain}${italyPath}`;
const sitemapXml = walk(dist.pathname).filter((item) => item.endsWith(".xml"));
if (!sitemapXml.some((file) => readFileSync(file, "utf8").includes(italyLoc))) {
  fail(`Sitemap is missing ${italyLoc}`);
}

const mauiPath = "/guides/maui-travel-guide/";
const mauiLoc = `https://${domain}${mauiPath}`;
if (!sitemapXml.some((file) => readFileSync(file, "utf8").includes(mauiLoc))) {
  fail(`Sitemap is missing ${mauiLoc}`);
}

const phoenixPath = "/guides/phoenix-travel-guide/";
const phoenixLoc = `https://${domain}${phoenixPath}`;
if (!sitemapXml.some((file) => readFileSync(file, "utf8").includes(phoenixLoc))) {
  fail(`Sitemap is missing ${phoenixLoc}`);
}

const banned = /four brothers|tamra|lana|todd|nicole|in circles|pumpelly/i;
const staleAffiliate = /no affiliate links|does not earn a commission on tickets, hotels, or restaurants/i;
const expediaUrls = [
  "https://expedia.com/affiliate/4ARR5rr",
  "https://expedia.com/affiliate/Vs07QR9",
  "https://expedia.com/affiliate/CMMvJK2",
  "https://expedia.com/affiliate/eml2Van",
  "https://expedia.com/affiliate/yQ3XrZs",
  "https://expedia.com/affiliate/pR07Idn",
  "https://expedia.com/affiliate/AYXrf3o",
  "https://expedia.com/affiliate/4hG7Q2t",
  "https://expedia.com/affiliate/faCWbBv",
  "https://expedia.com/affiliate/vfj73Qm",
  "https://expedia.com/affiliate/Tha30wQ",
  "https://expedia.com/affiliate/4VShK95",
  "https://expedia.com/affiliate/3rtirRL",
  "https://expedia.com/affiliate/Mgm9Qmc",
  "https://expedia.com/affiliate/zau7KFq",
  "https://expedia.com/affiliate/gji6lnE",
  "https://expedia.com/affiliate/OjxaB1B",
  "https://expedia.com/affiliate/aqikesT",
  "https://expedia.com/affiliate/Dlaisad",
  "https://expedia.com/affiliate/GHkQkPf",
];
const foundExpedia = new Set();
const requiredBookPages = [
  "book/index.html",
  "book/petit-le-mans/index.html",
  "book/rolex-24-daytona/index.html",
  "book/le-mans/index.html",
  "book/provence-riviera/index.html",
];
for (const rel of requiredBookPages) {
  try {
    statSync(join(dist.pathname, rel));
  } catch {
    fail(`Missing booking page ${rel}`);
  }
}

for (const file of htmlFiles) {
  const rel = relative(dist.pathname, file);
  const html = readFileSync(file, "utf8");
  if (banned.test(html)) fail(`${rel} contains a banned phrase`);
  if (staleAffiliate.test(html)) fail(`${rel} still says the site has no affiliate links`);
  if (/use rel="sponsored nofollow"|<code>rel="sponsored nofollow"<\/code>/.test(html)) {
    fail(`${rel} still shows the literal rel="sponsored nofollow" disclosure text`);
  }
  // Meta-refresh aliases such as /daytona-rolex-24/ and /guides/le-mans/ are not full site pages.
  if (!redirects.has(rel) && !html.includes('href="/book/"')) {
    fail(`${rel} is missing a Plan & Book link`);
  }
  if (!redirects.has(rel) && !html.includes('href="/contact/"')) {
    fail(`${rel} is missing a Contact link`);
  }

  const anchors = [...html.matchAll(/<a\b([^>]*)>/g)].map((match) => match[1]);
  for (const attrs of anchors) {
    const href = attr(attrs, /href="([^"]+)"/);
    if (!href.startsWith("https://expedia.com/affiliate/")) continue;
    foundExpedia.add(href);
    const relAttr = attr(attrs, /rel="([^"]+)"/);
    for (const token of ["sponsored", "nofollow", "noopener", "noreferrer"]) {
      if (!relAttr.split(/\s+/).includes(token)) {
        fail(`${rel} Expedia link ${href} is missing rel ${token}`);
      }
    }
  }
}

for (const url of expediaUrls) {
  if (!foundExpedia.has(url)) fail(`Missing Expedia affiliate URL ${url}`);
}
for (const url of foundExpedia) {
  if (!expediaUrls.includes(url)) fail(`Unexpected Expedia affiliate URL ${url}`);
}

const americanBan = [
  "book/petit-le-mans/index.html",
  "book/rolex-24-daytona/index.html",
  "book/provence-riviera/index.html",
  "guides/petit-le-mans/index.html",
  "guides/italy-florence-tuscany-coast/index.html",
  "guides/maui-travel-guide/index.html",
  "guides/phoenix-travel-guide/index.html",
];
for (const rel of americanBan) {
  const html = readFileSync(join(dist.pathname, rel), "utf8");
  if (/\bAmericans?\b/.test(html)) fail(`${rel} uses American framing outside Le Mans`);
}

const guideBookLinks = {
  "guides/americans-to-le-mans/index.html": "/book/le-mans/",
  "guides/after-le-mans-provence-and-the-riviera/index.html": "/book/provence-riviera/",
  "guides/le-mans-and-riviera/index.html": "/book/le-mans/",
  "guides/provence-and-the-riviera/index.html": "/book/provence-riviera/",
  "guides/rolex-24-at-daytona/index.html": "/book/rolex-24-daytona/",
  "guides/petit-le-mans/index.html": "/book/petit-le-mans/",
};
for (const [rel, href] of Object.entries(guideBookLinks)) {
  const html = readFileSync(join(dist.pathname, rel), "utf8");
  if (!html.includes("Plan &amp; Book Your Trip") && !html.includes("Plan & Book Your Trip")) {
    fail(`${rel} is missing the Plan & Book Your Trip block`);
  }
  if (!html.includes(`href="${href}"`)) fail(`${rel} does not link to ${href}`);
}
const bundle = readFileSync(join(dist.pathname, "guides/le-mans-and-riviera/index.html"), "utf8");
if (!bundle.includes('href="/book/provence-riviera/"')) {
  fail("Bundle guide does not link to the Provence booking page");
}

const previewVideos = {
  "guides/americans-to-le-mans/index.html": "YmZIcgYvl2o",
  "guides/le-mans-and-riviera/index.html": "h8QQSSwCmng",
  "guides/provence-and-the-riviera/index.html": "HdfuH-s11Xc",
  "guides/petit-le-mans/index.html": "4ICK-Ij1S7M",
  "guides/rolex-24-at-daytona/index.html": "Fy22CZC_jm8",
  "guides/italy-florence-tuscany-coast/index.html": "p5QelY5hjv4",
};
for (const [rel, videoId] of Object.entries(previewVideos)) {
  const html = readFileSync(join(dist.pathname, rel), "utf8");
  const embed = `https://www.youtube-nocookie.com/embed/${videoId}`;
  const iframe = html.match(/<iframe\b[^>]*>/i)?.[0] ?? "";
  if (!html.includes(embed)) fail(`${rel} is missing the preview embed ${embed}`);
  if (!iframe.includes(embed)) fail(`${rel} preview iframe src is not ${embed}`);
  if (!/loading="lazy"/.test(iframe)) fail(`${rel} preview embed is missing loading="lazy"`);
  const previewHeading =
    rel === "guides/rolex-24-at-daytona/index.html" || rel === "guides/italy-florence-tuscany-coast/index.html"
      ? "Watch the video"
      : "Preview the guide";
  if (!html.includes(previewHeading)) fail(`${rel} is missing the preview heading`);
  if (!html.includes('"@type":"VideoObject"')) fail(`${rel} is missing VideoObject schema`);
  if (!html.includes("video-summary")) fail(`${rel} is missing the video summary`);
  if (/Pumpelly/i.test(html)) fail(`${rel} includes a last name in public copy`);
}
const daytonaGuide = readFileSync(join(dist.pathname, "guides/rolex-24-at-daytona/index.html"), "utf8");
if (/HTzcBr3-LCY/.test(daytonaGuide)) {
  fail("Daytona guide still references the withdrawn preview video HTzcBr3-LCY");
}
if (!daytonaGuide.includes("Rolex 24 is coming up fast: January 28–31, 2027.")) {
  fail("Daytona guide is missing the 2027 race-week urgency line");
}
if (!daytonaGuide.includes("Look inside")) fail("Daytona guide is missing the Look inside preview");
if (!daytonaGuide.includes("When is the 2027 Rolex 24?")) {
  fail("Daytona guide should answer when the 2027 race is");
}
if (daytonaGuide.includes("Can I buy it?")) fail("Daytona guide still uses the Can I buy it FAQ");
if (daytonaGuide.includes("This page is the shelf copy, not a substitute for the file.")) {
  fail("Daytona guide still uses the shelf-copy line");
}
if (/at least 15 times|at least fifteen times/i.test(daytonaGuide)) {
  fail("Daytona guide still uses visit-count wording");
}
if (!daytonaGuide.includes("15+ years")) fail("Daytona guide should use 15+ years wording");
if (!daytonaGuide.includes("https://p1-buy-taps.helmly.workers.dev/tap?g=rolex-24&amp;b=") &&
    !daytonaGuide.includes("https://p1-buy-taps.helmly.workers.dev/tap?g=rolex-24&b=")) {
  fail("Daytona guide is missing buy-button tap tracking");
}
if (!daytonaGuide.includes('mode: "no-cors"') && !daytonaGuide.includes("mode:\"no-cors\"")) {
  fail("Daytona tap tracking should use fetch with mode no-cors");
}
if (daytonaGuide.includes("sendBeacon")) fail("Daytona tap tracking should prefer fetch over sendBeacon");
if (!daytonaGuide.includes('data-buy-tap="top"') || !daytonaGuide.includes('data-buy-tap="sticky"') || !daytonaGuide.includes('data-buy-tap="inside"')) {
  fail("Daytona guide is missing top, sticky, or inside buy-button tracking ids");
}

try {
  statSync(join(dist.pathname, "guides/petit-le-mans/index.html"));
} catch {
  fail("Missing guide page guides/petit-le-mans/index.html");
}
const home = readFileSync(join(dist.pathname, "index.html"), "utf8");
if (!home.includes('href="/guides/petit-le-mans/"')) fail("Home page does not feature the Petit Le Mans guide");
const guidesIndex = readFileSync(join(dist.pathname, "guides/index.html"), "utf8");
if (!guidesIndex.includes('href="/guides/petit-le-mans/"')) fail("Guides catalog does not feature the Petit Le Mans guide");
if (!home.includes('href="/guides/italy-florence-tuscany-coast/"')) {
  fail("Home page does not feature the Italy guide");
}
if (!guidesIndex.includes('href="/guides/italy-florence-tuscany-coast/"')) {
  fail("Guides catalog does not feature the Italy guide");
}
if (!home.includes('href="/guides/maui-travel-guide/"')) {
  fail("Home page does not feature the Maui guide");
}
if (!guidesIndex.includes('href="/guides/maui-travel-guide/"')) {
  fail("Guides catalog does not feature the Maui guide");
}
if (!home.includes('href="/guides/phoenix-travel-guide/"')) {
  fail("Home page does not feature the Phoenix guide");
}
if (!guidesIndex.includes('href="/guides/phoenix-travel-guide/"')) {
  fail("Guides catalog does not feature the Phoenix guide");
}
const italyGuide = readFileSync(join(dist.pathname, "guides/italy-florence-tuscany-coast/index.html"), "utf8");
if (!/everything you need to know before you go/i.test(italyGuide)) {
  fail("Italy guide should lead with everything you need to know before you go");
}
if (!italyGuide.includes("Stuart P.")) fail("Italy guide should use the Stuart P. byline");
for (const phrase of [
  "Hotel Bernini Palace",
  "Grand Hotel Cavour",
  "Mercato Centrale",
  "Giotto",
  "Divina Terrazza",
  "Osteria Vini e Vecchi Sapori",
  "buchette del vino",
  "Museo Ferrari",
  "Museo Enzo Ferrari",
  "painted parking lines",
  "2027 ZTL",
  "Cucina Giuseppina",
  "Certaldo Alto",
  "San Gimignano",
  "Hotel Il Pellicano",
  "8 April",
  "2 November",
  "Watch the clip",
  "34",
]) {
  if (!italyGuide.includes(phrase)) fail(`Italy guide is missing "${phrase}"`);
}
if (!italyGuide.includes("https://www.youtube-nocookie.com/embed/p5QelY5hjv4")) {
  fail("Italy guide should embed the public ZTL Short p5QelY5hjv4");
}
for (const otherItalyVideo of ["BlwcGkJ8bMg", "EcS7XRk2ne4", "f_BxrmKbSV8"]) {
  if (italyGuide.includes(otherItalyVideo)) fail(`Italy guide should not embed ${otherItalyVideo}`);
}
if (italyGuide.includes("Can I buy it?")) fail("Italy guide still uses the Can I buy it FAQ");
if (!italyGuide.includes(`mailto:${contactEmail}`)) fail("Italy guide should invite questions by email");

const mauiGuide = readFileSync(join(dist.pathname, "guides/maui-travel-guide/index.html"), "utf8");
if (!/everything you need to know before you go/i.test(mauiGuide)) {
  fail("Maui guide should lead with everything you need to know before you go");
}
if (!mauiGuide.includes("Stuart P.")) fail("Maui guide should use the Stuart P. byline");
if (mauiGuide.includes("Can I buy it?")) fail("Maui guide still uses the Can I buy it FAQ");
if (!mauiGuide.includes(`mailto:${contactEmail}`)) fail("Maui guide should invite questions by email");
if (!mauiGuide.includes("Look inside")) fail("Maui guide is missing the Look inside preview");
if (!mauiGuide.includes("https://p1-buy-taps.helmly.workers.dev/tap?g=maui&amp;b=") &&
    !mauiGuide.includes("https://p1-buy-taps.helmly.workers.dev/tap?g=maui&b=")) {
  fail("Maui guide is missing buy-button tap tracking");
}
if (!mauiGuide.includes('data-buy-tap="top"') || !mauiGuide.includes('data-buy-tap="sticky"') || !mauiGuide.includes('data-buy-tap="inside"')) {
  fail("Maui guide is missing top, sticky, or inside buy-button tracking ids");
}
if (!mauiGuide.includes('"@type":"FAQPage"') && !mauiGuide.includes('"@type": "FAQPage"')) {
  fail("Maui guide is missing FAQPage schema");
}
if (!mauiGuide.includes('"price":"19.00"')) fail("Maui guide JSON-LD price is not 19.00");
if (/Checkout isn't connected yet|TODO/i.test(mauiGuide)) {
  fail("Maui guide still shows checkout TODO copy");
}
if (!mauiGuide.includes('href="https://traveler81.gumroad.com/l/maui-travel-guide"')) {
  fail("Maui guide buy button is missing the live Gumroad link");
}
if (/Official race tickets/i.test(mauiGuide)) {
  fail("Maui guide should not show a race-ticket disclaimer");
}
if (!/everything you need to know before you go/i.test(mauiGuide)) {
  fail("Maui guide should lead with everything you need to know before you go");
}
const phoenixGuide = readFileSync(join(dist.pathname, "guides/phoenix-travel-guide/index.html"), "utf8");
if (!/everything you need to know before you go/i.test(phoenixGuide)) {
  fail("Phoenix guide should lead with everything you need to know before you go");
}
if (!phoenixGuide.includes("Stuart P.")) fail("Phoenix guide should use the Stuart P. byline");
if (phoenixGuide.includes("Can I buy it?")) fail("Phoenix guide still uses the Can I buy it FAQ");
if (!phoenixGuide.includes(`mailto:${contactEmail}`)) fail("Phoenix guide should invite questions by email");
if (!phoenixGuide.includes("Look inside")) fail("Phoenix guide is missing the Look inside preview");
if (!phoenixGuide.includes("https://p1-buy-taps.helmly.workers.dev/tap?g=phoenix&amp;b=") &&
    !phoenixGuide.includes("https://p1-buy-taps.helmly.workers.dev/tap?g=phoenix&b=")) {
  fail("Phoenix guide is missing buy-button tap tracking");
}
if (!phoenixGuide.includes('data-buy-tap="top"') || !phoenixGuide.includes('data-buy-tap="sticky"') || !phoenixGuide.includes('data-buy-tap="inside"')) {
  fail("Phoenix guide is missing top, sticky, or inside buy-button tracking ids");
}
if (!phoenixGuide.includes('"@type":"FAQPage"') && !phoenixGuide.includes('"@type": "FAQPage"')) {
  fail("Phoenix guide is missing FAQPage schema");
}
if (!phoenixGuide.includes('"price":"19.00"')) fail("Phoenix guide JSON-LD price is not 19.00");
if (/Checkout isn't connected yet|TODO/i.test(phoenixGuide)) {
  fail("Phoenix guide still shows checkout TODO copy");
}
if (!phoenixGuide.includes('href="https://traveler81.gumroad.com/l/phoenix-travel-guide"')) {
  fail("Phoenix guide buy button is missing the live Gumroad link");
}
if (/Official race tickets/i.test(phoenixGuide)) {
  fail("Phoenix guide should not show a race-ticket disclaimer");
}
const daytonaRaceNote = readFileSync(join(dist.pathname, "guides/rolex-24-at-daytona/index.html"), "utf8");
if (!daytonaRaceNote.includes("Official race tickets named on this page")) {
  fail("Daytona guide should keep the race-ticket disclaimer");
}

const raceIndependence = "Independent of the races, organizers, hotels, and businesses named. Not endorsed or sponsored.";
const neutralIndependence = "Independent of the hotels, tour operators, and businesses mentioned. Not endorsed or sponsored.";
const raceFooterPages = new Set([
  "guides/americans-to-le-mans/index.html",
  "guides/after-le-mans-provence-and-the-riviera/index.html",
  "guides/le-mans-and-riviera/index.html",
  "guides/rolex-24-at-daytona/index.html",
  "guides/petit-le-mans/index.html",
  "book/le-mans/index.html",
  "book/rolex-24-daytona/index.html",
  "book/petit-le-mans/index.html",
]);
for (const file of htmlFiles) {
  const rel = relative(dist.pathname, file);
  if (redirects.has(rel)) continue;
  const html = readFileSync(file, "utf8");
  if (html.includes("Independent of the races") && !raceFooterPages.has(rel)) {
    fail(`${rel} still says "Independent of the races"`);
  }
  if (raceFooterPages.has(rel)) {
    if (!html.includes(raceIndependence)) fail(`${rel} is missing the race independence footer`);
  } else if (!html.includes(neutralIndependence)) {
    fail(`${rel} is missing the neutral independence footer`);
  }
}
if (/Independent of the races/i.test(mauiGuide)) {
  fail("Maui guide should not say Independent of the races");
}
if (/Independent of the races/i.test(phoenixGuide)) {
  fail("Phoenix guide should not say Independent of the races");
}

const petit = readFileSync(join(dist.pathname, "book/petit-le-mans/index.html"), "utf8");
if (!petit.includes('href="/guides/petit-le-mans/"')) fail("Petit Le Mans booking page does not link to the guide");
if (!petit.includes("https://cgcbraselton.net/rentals")) fail("Petit Le Mans is missing the golf cart rental link");
if (!petit.includes("678-447-1475")) fail("Petit Le Mans is missing the golf cart phone number");
if (!/non-affiliate/i.test(petit)) fail("Petit Le Mans golf cart note is not marked non-affiliate");
if (/<a[^>]+cgcbraselton\.net[^>]*sponsored/i.test(petit)) {
  fail("Petit Le Mans golf cart link should not be marked sponsored");
}

const hub = readFileSync(join(dist.pathname, "book/index.html"), "utf8");
if (!hub.includes("Some hotel, car rental, and activity links on these pages are Expedia affiliate links")) {
  fail("Booking hub is missing the FTC affiliate disclosure");
}

const bundleGuide = readFileSync(join(dist.pathname, "guides/le-mans-and-riviera/index.html"), "utf8");
if (bundleGuide.includes("priced separately in the site config")) {
  fail("Bundle FAQ still says prices are in the site config");
}
if (!bundleGuide.includes("saves $7") && !bundleGuide.includes("saves $7.")) {
  fail("Bundle FAQ should state the computed savings");
}
const petitGuide = readFileSync(join(dist.pathname, "guides/petit-le-mans/index.html"), "utf8");
if (petitGuide.includes("Can I buy it?")) fail("Petit Le Mans guide still uses the Can I buy it FAQ");
for (const rel of [
  "guides/rolex-24-at-daytona/index.html",
  "guides/italy-florence-tuscany-coast/index.html",
  "guides/petit-le-mans/index.html",
  "guides/le-mans-and-riviera/index.html",
  "guides/americans-to-le-mans/index.html",
  "guides/maui-travel-guide/index.html",
  "guides/phoenix-travel-guide/index.html",
]) {
  const html = readFileSync(join(dist.pathname, rel), "utf8");
  if (!html.includes("Updated ")) fail(`${rel} is missing a visible updated date`);
}
const homeHtml = readFileSync(join(dist.pathname, "index.html"), "utf8");
for (const href of [
  "https://www.youtube.com/@P1TravelGuides",
  "https://www.instagram.com/p1travelguides/",
  "https://www.tiktok.com/@p1travelguides",
]) {
  if (!homeHtml.includes(href)) fail(`Home is missing social link ${href}`);
  if (!homeHtml.includes(`"sameAs"`) || !homeHtml.includes(href)) fail(`Organization sameAs is missing ${href}`);
}
const llms = readFileSync(join(dist.pathname, "llms.txt"), "utf8");
for (const id of ["Fy22CZC_jm8", "p5QelY5hjv4", "4ICK-Ij1S7M", "YmZIcgYvl2o", "h8QQSSwCmng"]) {
  if (!llms.includes(id)) fail(`llms.txt is missing video ${id}`);
}
if (!llms.includes("https://p1travelguides.com/guides/maui-travel-guide/")) {
  fail("llms.txt is missing the Maui guide");
}
if (!llms.includes("https://p1travelguides.com/guides/phoenix-travel-guide/")) {
  fail("llms.txt is missing the Phoenix guide");
}
const sitemapFiles = walk(dist.pathname).filter((item) => item.endsWith(".xml"));
if (!sitemapFiles.some((file) => readFileSync(file, "utf8").includes("<lastmod>"))) {
  fail("Sitemap is missing lastmod entries");
}
if (!sitemapFiles.some((file) => readFileSync(file, "utf8").includes(`https://${domain}/contact/`))) {
  fail("Sitemap is missing /contact/");
}

const privacy = readFileSync(join(dist.pathname, "privacy/index.html"), "utf8");
if (!/affiliate/i.test(privacy) || !/click/i.test(privacy)) {
  fail("Privacy page should describe affiliate click tracking");
}
if (!/anonymous buy-button tap counts are recorded with no personal data/i.test(privacy)) {
  fail("Privacy page should describe anonymous buy-button tap counts");
}

if (failures.length) {
  console.error(failures.map((item) => `- ${item}`).join("\n"));
  process.exit(1);
}

console.log(`Checked ${htmlFiles.length} pages, JSON-LD, links, prices, CNAME, sitemap, and RSS.`);
