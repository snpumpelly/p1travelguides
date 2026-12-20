export const affiliateDisclosure =
  "Some hotel, car rental, and activity links on these pages are Expedia affiliate links — P1 Travel Guides may earn a small commission if you book through them, at no extra cost to you. We never take commissions on official race tickets.";

export const expediaAffiliateUrls = [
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
] as const;

export interface BookingLink {
  label: string;
  href: (typeof expediaAffiliateUrls)[number];
  note?: string;
}

export interface BookingGroup {
  heading: string;
  links: BookingLink[];
}

export interface TripBooking {
  slug: string;
  kicker: string;
  title: string;
  seoTitle: string;
  description: string;
  lede: string;
  intro: string[];
  groups: BookingGroup[];
  guideHref?: string;
  guideLabel?: string;
  extraGuideHref?: string;
  extraGuideLabel?: string;
}

export const trips: TripBooking[] = [
  {
    slug: "petit-le-mans",
    kicker: "Road Atlanta",
    title: "Petit Le Mans at Road Atlanta",
    seoTitle: "Book Petit Le Mans: Braselton Hotels, ATL Vans & Atlanta",
    description:
      "Hotel, van, and activity booking links for Petit Le Mans at Road Atlanta. Braselton stays, Atlanta Airport rentals, and a Sunday in the city.",
    lede: "Braselton for the bed, a van from ATL for the gear, and Atlanta on Sunday if the flight home can wait.",
    intro: [
      "Petit Le Mans is a Road Atlanta weekend. The useful hotels are in Braselton, close to the track, not a downtown Atlanta commute dressed up as a race plan.",
      "In 2026 I booked Country Inn & Suites by Radisson in Braselton for my father. That is the hotel pick on this page. I am not reviewing rooms I did not use.",
      "If you are flying, land at Atlanta Airport and rent the van there. Coolers, chairs, and a pop-up tent do not fit a compact car the way the listing photo suggests.",
    ],
    groups: [
      {
        heading: "Hotels",
        links: [
          {
            label: "Country Inn & Suites by Radisson, Braselton",
            href: "https://expedia.com/affiliate/4ARR5rr",
            note: "Our 2026 hotel pick. I booked this for my father that year.",
          },
          {
            label: "Chateau Elan Winery & Resort, Braselton",
            href: "https://expedia.com/affiliate/Vs07QR9",
            note: "The resort option right near the track.",
          },
          {
            label: "Compare all Braselton, GA hotels",
            href: "https://expedia.com/affiliate/CMMvJK2",
            note: "The full Braselton list, if the two named hotels are full or the wrong fit.",
          },
        ],
      },
      {
        heading: "Rental cars and vans",
        links: [
          {
            label: "Atlanta Airport (ATL) car & minivan rentals",
            href: "https://expedia.com/affiliate/eml2Van",
            note: "Strongly recommend a van. You will want the space for coolers, chairs, and pop-up tents.",
          },
        ],
      },
      {
        heading: "Activities",
        links: [
          {
            label: "Things to do in Atlanta",
            href: "https://expedia.com/affiliate/yQ3XrZs",
            note: "A good use of Sunday downtown before you fly out.",
          },
        ],
      },
    ],
    guideHref: "/guides/petit-le-mans/",
    guideLabel: "Petit Le Mans at Road Atlanta guide",
  },
  {
    slug: "rolex-24-daytona",
    kicker: "Daytona International Speedway",
    title: "Rolex 24 at Daytona",
    seoTitle: "Book Rolex 24 at Daytona: Hotels, MCO Cars & Daytona Beach",
    description:
      "Hotel, rental car, and activity booking links for the Rolex 24 at Daytona, including ONE DAYTONA, Speedway hotels, and Orlando Airport for Sunday night.",
    lede: "A hotel bed if you are not camping inside, a car from Orlando, and a Sunday night at MCO if the race day flight is a bad idea.",
    intro: [
      "I have been to the Rolex 24 at least fifteen times, and I have always stayed inside the track. These links are for a hotel, a rental, or a night by the airport. They are not a review of rooms I used on those race weekends.",
      "If you want the infield version, that is the Daytona guide. If you want a bed outside the fence, start here.",
    ],
    groups: [
      {
        heading: "Hotels",
        links: [
          {
            label: "The DAYTONA, Autograph Collection (ONE DAYTONA)",
            href: "https://expedia.com/affiliate/pR07Idn",
            note: "The hotel at ONE DAYTONA, across from the Speedway.",
          },
          {
            label: "Compare Daytona Beach & Speedway hotels",
            href: "https://expedia.com/affiliate/AYXrf3o",
          },
          {
            label: "Orlando International Airport (MCO) hotels",
            href: "https://expedia.com/affiliate/4hG7Q2t",
            note: "For Sunday night after the race, if you are flying home from Orlando.",
          },
        ],
      },
      {
        heading: "Rental cars and vans",
        links: [
          {
            label: "Orlando Airport (MCO) car & minivan rentals",
            href: "https://expedia.com/affiliate/faCWbBv",
          },
        ],
      },
      {
        heading: "Activities",
        links: [
          {
            label: "Things to do in Daytona Beach",
            href: "https://expedia.com/affiliate/vfj73Qm",
          },
        ],
      },
    ],
    guideHref: "/guides/rolex-24-at-daytona/",
    guideLabel: "Rolex 24 at Daytona guide",
  },
  {
    slug: "le-mans",
    kicker: "24 Hours of Le Mans",
    title: "Americans to Le Mans (24 Hours of Le Mans)",
    seoTitle: "Book Le Mans: Hotels, CDG Cars & Paris Activities",
    description:
      "Hotel, rental car, and activity booking links for Americans going to the 24 Hours of Le Mans, including Le Mans, Tours, the Loire Valley, and Paris.",
    lede: "Tickets first. Then the bed in Le Mans, a car or van from CDG, and Paris or the Loire if the trip is longer than race week.",
    intro: [
      "If you are coming from the United States, lock the tickets before you fall in love with a room. Race week fills early, and a great hotel with no way through the gate is just a hotel in France in June.",
      "Charles de Gaulle is the airport that fits this trip. In 2026 we needed a van, and we lost the Drivers' Parade to a rush-hour crossing of Paris. Book the vehicle with the luggage in mind, and do not donate Friday afternoon to the ring road.",
      "We stayed Sunday night in Le Mans. That last choice was one of the best we made. Do not put a Sunday-night flight out of Paris on the same day as the flag.",
    ],
    groups: [
      {
        heading: "Hotels",
        links: [
          {
            label: "Compare Le Mans hotels",
            href: "https://expedia.com/affiliate/Tha30wQ",
            note: "Downtown is the base I would pick if I could get it. Confirm the tram or the drive before you book the pretty place farther out.",
          },
          {
            label: "Tours & Loire Valley hotels",
            href: "https://expedia.com/affiliate/4VShK95",
          },
          {
            label: "Paris hotels",
            href: "https://expedia.com/affiliate/3rtirRL",
          },
        ],
      },
      {
        heading: "Rental cars and vans",
        links: [
          {
            label: "Paris Charles de Gaulle Airport (CDG) car & van rentals",
            href: "https://expedia.com/affiliate/Mgm9Qmc",
            note: "Most rental cars in France are manual. If you do not drive a stick, say so when you book.",
          },
        ],
      },
      {
        heading: "Activities",
        links: [
          {
            label: "Paris & Loire Valley tours and activities",
            href: "https://expedia.com/affiliate/zau7KFq",
          },
        ],
      },
    ],
    guideHref: "/guides/americans-to-le-mans/",
    guideLabel: "Americans to Le Mans guide",
    extraGuideHref: "/guides/le-mans-and-riviera/",
    extraGuideLabel: "Le Mans and the Riviera bundle",
  },
  {
    slug: "provence-riviera",
    kicker: "South of France",
    title: "Provence & the French Riviera",
    seoTitle: "Book Provence & the Riviera: Hotels, NCE Cars & Nice",
    description:
      "Hotel, rental car, and activity booking links for Provence and the French Riviera, including first-hand stays in Èze and Villefranche-sur-Mer.",
    lede: "The two Riviera hotels we actually used, Aix as a base, a car from Nice, and the coast if you still have a free afternoon.",
    intro: [
      "In June 2026 we spent two nights at Château de la Chèvre d'Or in Èze and three nights at the Welcome Hotel in Villefranche-sur-Mer. Those are first-hand stays. Ask the Welcome for a top-floor corner room.",
      "Aix was the first base. The old town is a walking city once the car is parked. Nice Côte d'Azur is the airport that fits the end of this trip.",
    ],
    groups: [
      {
        heading: "Hotels",
        links: [
          {
            label: "Château de la Chèvre d'Or, Èze",
            href: "https://expedia.com/affiliate/gji6lnE",
            note: "First-hand stay. Two nights is the right amount. The village is car-free, so pack as if someone else carries the bags.",
          },
          {
            label: "Welcome Hotel, Villefranche-sur-Mer",
            href: "https://expedia.com/affiliate/OjxaB1B",
            note: "First-hand stay. Ask for a top-floor corner room.",
          },
          {
            label: "Aix-en-Provence hotels",
            href: "https://expedia.com/affiliate/aqikesT",
          },
        ],
      },
      {
        heading: "Rental cars",
        links: [
          {
            label: "Nice Côte d'Azur Airport (NCE) car rentals",
            href: "https://expedia.com/affiliate/Dlaisad",
          },
        ],
      },
      {
        heading: "Activities",
        links: [
          {
            label: "Nice & French Riviera tours and activities",
            href: "https://expedia.com/affiliate/GHkQkPf",
          },
        ],
      },
    ],
    guideHref: "/guides/provence-and-the-riviera/",
    guideLabel: "Provence & the Riviera guide",
    extraGuideHref: "/guides/after-le-mans-provence-and-the-riviera/",
    extraGuideLabel: "After Le Mans add-on",
  },
];

export function tripBySlug(slug: string) {
  return trips.find((trip) => trip.slug === slug);
}

export const guideBookingLinks: Record<
  string,
  { href: string; kicker: string; title: string }[]
> = {
  "americans-to-le-mans": [
    {
      href: "/book/le-mans/",
      kicker: "24 Hours of Le Mans",
      title: "Hotels, cars, and activities",
    },
  ],
  "after-le-mans-provence-and-the-riviera": [
    {
      href: "/book/provence-riviera/",
      kicker: "Provence & the Riviera",
      title: "Hotels, cars, and activities",
    },
  ],
  "le-mans-and-riviera": [
    {
      href: "/book/le-mans/",
      kicker: "24 Hours of Le Mans",
      title: "Race-week hotels, cars, and activities",
    },
    {
      href: "/book/provence-riviera/",
      kicker: "Provence & the Riviera",
      title: "South of France hotels, cars, and activities",
    },
  ],
  "provence-and-the-riviera": [
    {
      href: "/book/provence-riviera/",
      kicker: "Provence & the Riviera",
      title: "Hotels, cars, and activities",
    },
  ],
  "rolex-24-at-daytona": [
    {
      href: "/book/rolex-24-daytona/",
      kicker: "Rolex 24 at Daytona",
      title: "Hotels, cars, and activities",
    },
  ],
  "petit-le-mans": [
    {
      href: "/book/petit-le-mans/",
      kicker: "Petit Le Mans at Road Atlanta",
      title: "Hotels, vans, and activities",
    },
  ],
};
