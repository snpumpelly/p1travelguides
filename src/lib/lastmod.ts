/** Real last-modified dates for sitemap lastmod. Guide content dates come from the files. */
export const pageLastmod: Record<string, string> = {
  "/": "2026-12-31",
  "/about/": "2026-12-29",
  "/contact/": "2026-12-29",
  "/privacy/": "2026-12-29",
  "/terms/": "2026-12-29",
  "/guides/": "2026-12-31",
  "/articles/": "2027-01-02",
  "/book/": "2026-12-29",
  "/book/petit-le-mans/": "2026-12-29",
  "/book/rolex-24-daytona/": "2026-12-29",
  "/book/le-mans/": "2026-12-29",
  "/book/provence-riviera/": "2026-12-29",
  "/guides/americans-to-le-mans/": "2026-12-29",
  "/guides/after-le-mans-provence-and-the-riviera/": "2026-12-29",
  "/guides/le-mans-and-riviera/": "2026-12-29",
  "/guides/provence-and-the-riviera/": "2026-12-29",
  "/guides/rolex-24-at-daytona/": "2026-12-29",
  "/guides/petit-le-mans/": "2026-12-29",
  "/guides/italy-florence-tuscany-coast/": "2026-12-29",
  "/guides/maui-travel-guide/": "2026-12-30",
  "/guides/phoenix-travel-guide/": "2026-12-31",
  "/articles/a-first-timers-le-mans-race-week/": "2026-12-29",
  "/articles/le-mans-grandstands-and-tertre-rouge/": "2026-12-29",
  "/articles/le-mans-parking-lots-name-not-color/": "2026-12-29",
  "/articles/paris-to-le-mans-tgv-or-car/": "2026-12-29",
  "/articles/provence-and-riviera-one-to-two-weeks/": "2026-12-29",
  "/articles/where-to-stay-for-the-24-hours-of-le-mans/": "2026-12-29",
  "/articles/how-do-i-get-to-the-rolex-24-at-daytona/": "2026-12-29",
  "/articles/should-i-stay-inside-the-track-at-the-rolex-24/": "2026-12-29",
  "/articles/what-do-grandstand-only-tickets-leave-out-at-the-rolex-24/": "2026-12-29",
  "/articles/rolex-24-parking-and-infield-camping/": "2027-01-02",
  "/articles/le-mans-camping-vs-hotel/": "2027-01-02",
  "/articles/maui-where-to-stay/": "2027-01-02",
  "/articles/phoenix-in-spring-what-to-plan/": "2027-01-02",
};

export function lastmodFor(url: string) {
  const path = new URL(url).pathname;
  return pageLastmod[path];
}
