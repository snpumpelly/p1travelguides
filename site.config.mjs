/**
 * P1 Travel Guides — the only place to change the public URL, prices,
 * and Gumroad links.
 *
 * GitHub Pages needs the same hostname in the repository Pages settings.
 * See the README.
 */

export const domain = "p1travelguides.com";

/** No trailing slash. */
export const siteUrl = `https://${domain}`;

/**
 * "/" is correct for a custom domain and for a user site (username.github.io).
 * A project site without a custom domain needs "/repository-name/" instead.
 */
export const base = "/";

export const siteName = "P1 Travel Guides";
export const publisher = "P1 Management LLC";
export const author = "Stuart Pumpelly";

export const tagline =
  "First-hand travel guides from people who've actually been. Everything you need to know before you go.";

/** The only contact address. Pages that invite a question use this mailto link. */
export const contactEmail = "hello@p1travelguides.com";

/** USD prices for the digital PDFs. Change them here only. */
export const prices = {
  leMans: { amount: 24, currency: "USD" },
  rivieraAddon: { amount: 12, currency: "USD" },
  bundle: { amount: 29, currency: "USD" },
  provence: { amount: 19, currency: "USD" },
  daytona: { amount: 19, currency: "USD" },
};

/**
 * TODO: replace each value with the real Gumroad product URL.
 * A blank URL, or any URL containing "TODO", keeps the buy button disabled.
 * Accepted shapes:
 *   https://gumroad.com/l/your-product
 *   https://yourname.gumroad.com/l/your-product
 */
export const gumroad = {
  leMans: "https://gumroad.com/l/TODO-americans-to-le-mans",
  rivieraAddon: "https://gumroad.com/l/TODO-after-le-mans-riviera",
  bundle: "https://gumroad.com/l/TODO-le-mans-riviera-bundle",
  provence: "https://gumroad.com/l/TODO-provence-and-the-riviera",
  daytona: "https://traveler81.gumroad.com/l/daytona-rolex-24-guide",
};

const GUMROAD_URL = /^https:\/\/([a-z0-9-]+\.)?gumroad\.com\/l\/[a-z0-9][a-z0-9_-]*$/i;

export function isGumroadReady(url) {
  if (!url || typeof url !== "string") return false;
  if (/todo/i.test(url)) return false;
  return GUMROAD_URL.test(url);
}

export function formatPrice(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
