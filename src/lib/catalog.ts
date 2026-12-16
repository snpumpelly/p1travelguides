import type { CollectionEntry } from "astro:content";
import { formatPrice, gumroad, isGumroadReady, prices, type PriceKey } from "../../site.config.mjs";

export function offerFor(guide: CollectionEntry<"guides">) {
  const key = guide.data.priceKey as PriceKey | undefined;
  if (!key) return null;
  const price = prices[key];
  const url = gumroad[key];
  return {
    key,
    amount: price.amount,
    currency: price.currency,
    formatted: formatPrice(price.amount),
    gumroadUrl: url,
    ready: isGumroadReady(url),
  };
}

export function bundleSavings() {
  const separate = prices.leMans.amount + prices.rivieraAddon.amount;
  const savings = separate - prices.bundle.amount;
  return {
    separate,
    savings,
    separateFormatted: formatPrice(separate),
    savingsFormatted: formatPrice(savings),
  };
}

export function needsGumroad(guides: CollectionEntry<"guides">[]) {
  return guides.some((guide) => offerFor(guide)?.ready);
}

export function relatedGuides(guide: CollectionEntry<"guides">, all: CollectionEntry<"guides">[]) {
  return guide.data.related
    .map((id) => all.find((entry) => entry.id === id))
    .filter((entry): entry is CollectionEntry<"guides"> => Boolean(entry));
}
