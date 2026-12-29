import { author, contactEmail, publisher, siteName, siteUrl, tagline } from "../../site.config.mjs";

export const organizationId = `${siteUrl}/#organization`;

export function absolute(path: string) {
  return new URL(path, siteUrl).href;
}

export function organizationNode() {
  return {
    "@type": "Organization",
    "@id": organizationId,
    name: siteName,
    legalName: publisher,
    url: absolute("/"),
    logo: {
      "@type": "ImageObject",
      url: absolute("/logo.png"),
      width: 512,
      height: 512,
    },
    description: tagline,
    email: contactEmail,
    founder: {
      "@type": "Person",
      name: author,
      url: absolute("/about/"),
    },
    sameAs: [
      "https://www.youtube.com/@P1TravelGuides",
      "https://www.instagram.com/p1travelguides/",
      "https://www.tiktok.com/@p1travelguides",
    ],
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: siteName,
    url: absolute("/"),
    description: tagline,
    publisher: { "@id": organizationId },
    inLanguage: "en-US",
  };
}

export function breadcrumbNode(items: { name: string; href: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.href),
    })),
  };
}

export function graph(nodes: Record<string, unknown>[], includeWebsite = false) {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationNode(), ...(includeWebsite ? [websiteNode()] : []), ...nodes],
  };
}

/** Instant digital delivery: no warehouse handling and no transit. */
function instantDeliveryWindow() {
  return {
    "@type": "QuantitativeValue",
    minValue: 0,
    maxValue: 0,
    unitCode: "DAY",
  };
}

export function productNode(input: {
  name: string;
  description: string;
  sku: string;
  image: string | string[];
  url: string;
  price: number;
  currency: string;
  ready: boolean;
}) {
  return {
    "@type": "Product",
    name: input.name,
    description: input.description,
    sku: input.sku,
    image: Array.isArray(input.image) ? input.image : [input.image],
    brand: { "@type": "Brand", name: siteName },
    offers: {
      "@type": "Offer",
      url: input.url,
      priceCurrency: input.currency,
      price: input.price.toFixed(2),
      availability: input.ready ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": organizationId },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "US",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 2,
        returnFees: "https://schema.org/FreeReturn",
        merchantReturnLink: absolute("/terms/"),
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 0,
          currency: input.currency,
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "US",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: instantDeliveryWindow(),
          transitTime: instantDeliveryWindow(),
        },
      },
    },
  };
}

export function faqNode(items: { question: string; answer: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function videoNode(input: {
  name: string;
  description: string;
  videoId: string;
  uploadDate: string;
  duration: string;
  url: string;
}) {
  return {
    "@type": "VideoObject",
    name: input.name,
    description: input.description,
    thumbnailUrl: [`https://i.ytimg.com/vi/${input.videoId}/hqdefault.jpg`],
    uploadDate: input.uploadDate,
    duration: input.duration,
    embedUrl: `https://www.youtube-nocookie.com/embed/${input.videoId}`,
    contentUrl: `https://www.youtube.com/watch?v=${input.videoId}`,
    publisher: { "@id": organizationId },
    mainEntityOfPage: input.url,
  };
}

export function articleNode(input: {
  headline: string;
  description: string;
  url: string;
  image?: string;
  datePublished: Date;
  dateModified?: Date;
}) {
  return {
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    mainEntityOfPage: input.url,
    datePublished: input.datePublished.toISOString(),
    dateModified: (input.dateModified ?? input.datePublished).toISOString(),
    author: {
      "@type": "Person",
      name: author,
      url: absolute("/about/"),
    },
    publisher: { "@id": organizationId },
    ...(input.image ? { image: [input.image] } : {}),
    inLanguage: "en-US",
  };
}
