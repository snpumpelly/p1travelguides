export const domain: string;
export const siteUrl: string;
export const base: string;
export const siteName: string;
export const publisher: string;
export const author: string;
export const tagline: string;
export const contactEmail: string;

export type PriceKey =
  | "leMans"
  | "rivieraAddon"
  | "bundle"
  | "provence"
  | "daytona"
  | "petitLeMans"
  | "italy"
  | "maui"
  | "phoenix";

export const prices: Record<PriceKey, { amount: number; currency: "USD" }>;
export const gumroad: Record<PriceKey, string>;

export function isGumroadReady(url: string | undefined): boolean;
export function formatPrice(amount: number): string;
