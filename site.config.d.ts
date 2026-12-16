export const domain: string;
export const siteUrl: string;
export const base: string;
export const siteName: string;
export const publisher: string;
export const author: string;
export const tagline: string;
export const contactEmail: string;

export type PriceKey = "leMans" | "rivieraAddon" | "bundle" | "provence";

export const prices: Record<PriceKey, { amount: number; currency: "USD" }>;
export const gumroad: Record<PriceKey, string>;

export const signup: {
  provider: null | "buttondown" | "mailerlite" | "convertkit";
  action: string;
  emailField: string;
  hiddenFields: Record<string, string>;
  buttonLabel: string;
};

export function isGumroadReady(url: string | undefined): boolean;
export function isSignupReady(config?: typeof signup): boolean;
export function formatPrice(amount: number): string;
