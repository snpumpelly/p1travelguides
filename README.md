# P1 Travel Guides

Static site for the travel guides Stuart writes and P1 Management LLC publishes. The address is [p1travelguides.com](https://p1travelguides.com).

The site is a set of files. GitHub Pages is the host to use. `netlify.toml` is an optional alternative if you later point the same repository at Netlify. Nothing here needs a server, a secret, or an analytics key.

## Run it locally

Node 22 or newer.

```bash
npm install
npm run dev
```

`npm run build` writes `dist/`. `npm run preview` serves that folder. `npm run check:site` reads `dist/` and checks titles, canonicals, JSON-LD, internal links, the disabled checkout, and the CNAME.

## The one config file

Change public values in `site.config.mjs` only.

| Value | What to do |
| --- | --- |
| `domain` | `p1travelguides.com` until you buy a different name. The build writes this into `public/CNAME` and into `dist/CNAME`. |
| `contactEmail` | `hello@p1travelguides.com`. This is the only contact address. The site does not collect email. |
| `prices` | Le Mans $24, Riviera add-on $12, bundle $29, Provence & the Riviera $19, Daytona $19, Petit Le Mans $19, Italy $19, Maui $19, Phoenix $19. |
| `gumroad.*` | Live product URLs on traveler81.gumroad.com. A blank URL, or one containing `TODO`, keeps that buy button disabled. |
| `base` | Leave it as `/` for this custom domain. |

A Gumroad URL that contains `TODO` is treated as not ready.

## GitHub Pages

The workflow is `.github/workflows/pages.yml`. It installs, builds, checks the output, and deploys `dist/` with GitHub's Pages actions. It runs on every push to `main`, and you can run it by hand from the Actions tab.

### 1. Turn Pages on

In the repository on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Do that before you expect the first deploy to succeed. The workflow needs the Pages environment, which GitHub creates when Pages is set to Actions.

This repository deploys from your own GitHub account. The workflow does not set the custom domain by itself.

### 2. Set the custom domain in Pages

**Settings → Pages → Custom domain:** enter the same hostname as `domain` in `site.config.mjs` (`p1travelguides.com`). Save.

GitHub's notes for an Actions deploy: a `CNAME` file in the built site does not replace that setting. This repo still generates `CNAME` on every build so the hostname in the files matches the config. If you change the domain, change `site.config.mjs`, rebuild, and put the same hostname in the Pages setting.

Verify the domain when GitHub asks. That is a TXT record, shown on the Pages screen, usually at `_github-pages-challenge-<your username>`. Do this before you point the site's DNS at GitHub, so the name cannot be claimed by another Pages site.

### 3. DNS

At the registrar for `p1travelguides.com`, remove any old A, AAAA, or CNAME records on the apex and on `www`. Do not use a wildcard record.

**Apex** (`p1travelguides.com`), four A records:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

And four AAAA records:

| Type | Name | Value |
| --- | --- | --- |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |

**www**, one CNAME:

| Type | Name | Value |
| --- | --- | --- |
| CNAME | `www` | `<your GitHub username>.github.io` |

That target is your user site, `username.github.io`. It is not `pages.github.io`, and it is not the repository name.

With the Pages custom domain set to the apex, and both the apex records and the `www` CNAME in place, GitHub serves `https://p1travelguides.com` and redirects `www` to it. DNS can take a while. GitHub's own check is on the Pages settings page.

### 4. HTTPS

After the DNS check on the Pages page is clean, turn on **Enforce HTTPS**.

GitHub requests a certificate from Let's Encrypt. That can take up to 24 hours, and the checkbox stays unavailable until the certificate exists. Leave the box off until GitHub offers it. If a CAA record at the registrar only allows some other certificate authority, either remove it or add `letsencrypt.org`.

The site then answers at `https://p1travelguides.com`. `http://` and `www` redirect there.

## Checkout and contact

Buy buttons call Gumroad only when `isGumroadReady` accepts the URL. There is no card form on this site. Gumroad's overlay script is added only after a real URL is in the config.

The site does not collect email. There is no signup form and no mailing list. Questions use a `mailto:` link to `contactEmail`.

## Plan and book

`/book/` is the hub for hotel, rental car, and activity links. The four trip pages are `/book/petit-le-mans/`, `/book/rolex-24-daytona/`, `/book/le-mans/`, and `/book/provence-riviera/`. Expedia links on those pages use `SponsoredLink` and `rel="sponsored nofollow noopener noreferrer"`. Official race tickets are never affiliate links.

## Add a guide

Add `src/content/guides/<slug>.md`. The front matter matches the other guides: title, summary, audience, what's inside, a few sample paragraphs, and an FAQ. Set `priceKey` to a key that already exists in `site.config.mjs`, and add the Gumroad URL beside that key.

A guide that is not for sale yet uses `status: coming-soon` and no `priceKey`. It does not publish a price or a checkout link.

The next guide, whenever you write it, is another file in that folder. A guide with `lookInside` preview images shows a Look inside section on its product page.

A for-sale guide page uses three buy buttons, the same pattern as the Rolex 24 at Daytona page: a top button (`data-buy-tap="top"`), a second button right after the What's inside section (`data-buy-tap="inside"`), and a sticky mobile buy bar (`data-buy-tap="sticky"`). Each button opens Gumroad overlay checkout and reports the tap to `https://p1-buy-taps.helmly.workers.dev/tap?g=<guide>`. The shared guide template already adds this pattern.

## Add an article

Add `src/content/articles/<slug>.mdx`. Set `relatedGuides` to guide ids that exist. The article index, the RSS feed, and the sitemap pick it up on the next build. Keep the piece inside what the guides and the notes actually say. The journal is the public excerpt. The PDF is the product.

## Optional: Netlify or Vercel

`netlify.toml` builds with `npm run build` and publishes `dist/`. It sets security headers and long cache headers for `/_astro/*` and `/fonts/*`. It does not add a single-page redirect, and it does not use Netlify Forms.

On Vercel, import the repository, leave the framework as Astro, and publish the static `dist` output. Do not add a server adapter. Set the production domain to the same hostname as `domain`.

Either host can serve the files. The GitHub Actions workflow is the one this repo is written for.

## Fonts, photos, and analytics

Playfair Display and Source Sans 3 are self-hosted in `public/fonts/` (Latin, including the French accents used on the site). The OFL licenses are next to the files. The font CSS points at `/fonts/…`, which matches `base: "/"`. A project site served from `/repository-name/` would need those URLs updated.

Photographs are Stuart's. Captions that say 2018 are from the 2018 trip.

The analytics slot in `src/layouts/BaseLayout.astro` is an HTML comment. Plausible or GA4 stays off until you paste a real tag and deploy again. Do not commit a secret. There isn't a place for one.

## Legal pages

Privacy states that the site does not collect personal data, and that Gumroad handles checkout. The terms say a purchase is a personal PDF and that the buy button opens Gumroad.
