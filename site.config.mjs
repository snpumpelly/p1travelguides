/**
 * P1 Travel Guides — the only place to change the public URL, prices,
 * Gumroad links, and the email sign-up.
 *
 * The domain is not purchased yet. When it is, change `domain` and rebuild.
 * GitHub Pages also needs that same hostname in the repository Pages settings.
 * See the README.
 */

/** TODO: buy and connect this domain, then confirm it here. */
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

/**
 * TODO: confirm this mailbox once the domain exists and mail is set up.
 * The contact page uses it as a mailto link.
 */
export const contactEmail = "hello@p1travelguides.com";

/** USD prices for the digital PDFs. Change them here only. */
export const prices = {
  leMans: { amount: 24, currency: "USD" },
  rivieraAddon: { amount: 12, currency: "USD" },
  bundle: { amount: 29, currency: "USD" },
  provence: { amount: 19, currency: "USD" },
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
};

/**
 * Email sign-up. This site is static (GitHub Pages), so the form POSTs
 * straight to a provider. Leave `provider` as null until you have one.
 * Until then the form is disabled and does not submit.
 *
 * Buttondown
 *   provider: "buttondown"
 *   action: "https://buttondown.com/api/emails/embed-subscribe/YOUR_USERNAME"
 *   emailField: "email"
 *   hiddenFields: { embed: "1" }
 *
 * MailerLite
 *   provider: "mailerlite"
 *   action: the form action URL from their HTML embed (not the JavaScript snippet)
 *   emailField: the email input name from that embed, often "fields[email]"
 *   hiddenFields: every hidden input from that embed
 *
 * ConvertKit / Kit
 *   provider: "convertkit"
 *   action: "https://app.kit.com/forms/YOUR_FORM_ID/subscriptions"
 *   emailField: "email_address"
 *   hiddenFields: {}
 */
export const signup = {
  /** @type {null | "buttondown" | "mailerlite" | "convertkit"} */
  provider: null,
  /** TODO: full HTTPS form POST URL from Buttondown, MailerLite, or ConvertKit. */
  action: "",
  emailField: "email",
  /** @type {Record<string, string>} */
  hiddenFields: {},
  buttonLabel: "Email me when it's ready",
};

const GUMROAD_URL = /^https:\/\/([a-z0-9-]+\.)?gumroad\.com\/l\/[a-z0-9][a-z0-9_-]*$/i;

export function isGumroadReady(url) {
  if (!url || typeof url !== "string") return false;
  if (/todo/i.test(url)) return false;
  return GUMROAD_URL.test(url);
}

export function isSignupReady(config = signup) {
  if (!config?.provider || !config.action) return false;
  if (!/^https:\/\//i.test(config.action)) return false;
  if (/todo/i.test(config.action)) return false;
  return ["buttondown", "mailerlite", "convertkit"].includes(config.provider);
}

export function formatPrice(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
