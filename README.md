# Parker's Funeral Directors website

The website for Parker's Independent Family Funeral Directors (parkersfd.co.uk).

- **Frontend:** [Astro](https://astro.build) 7, built to static HTML
- **Content:** [Sanity](https://www.sanity.io) (Studio in `studio/`)
- **Hosting:** Cloudflare Workers (static assets + one Worker route for the contact form)
- **Contact form:** Cloudflare Turnstile (spam check) + Cloudflare Email Service (sends the email)

| | |
| --- | --- |
| Live site | https://www.parkersfd.co.uk |
| Sanity project ID | _set after setup_ (see step 2 below) |
| Dataset | `production` (public: no token needed to read published content) |
| Hosted Studio | https://parkersfd.sanity.studio (after first deploy) |
| Repository | https://github.com/ChristianSanders17/ParkersfdAstro |
| Node | 24 (`.node-version`); Astro needs ≥ 22.23 |

## Working on the site

```bash
npm ci
npm run dev        # http://localhost:4321, with Cloudflare bindings emulated
npm run build      # type-check and build into dist/
npm run preview    # build, then serve dist/ with Wrangler (closest to production)
```

The Studio is a separate package:

```bash
cd studio
npm ci
cp .env.example .env    # fill in SANITY_STUDIO_PROJECT_ID
npm run dev             # http://localhost:3333
```

### Where content comes from

- With `PUBLIC_SANITY_PROJECT_ID` set (in `.env` locally, or as a Cloudflare
  build variable), every build fetches the published content from Sanity.
- Without it, the site builds from `src/content/data.ts`: the content as it
  was on the old Gatsby site. That's what makes the site work before Sanity
  is set up. Once Sanity is live, edit content in the Studio, not here.

### Project layout

```
src/
  pages/index.astro         the one-page site
  pages/api/contact.ts      contact form handler (runs on Cloudflare)
  components/               Header, Footer, ContactForm, Testimonials, Image…
  content/data.ts           fallback content + source for the Sanity seed
  lib/content.ts            loads content from Sanity or the fallback
  styles/global.css         design tokens and base styles
  assets/images/            original photos (optimised at build time)
public/
  files/                    original price list PDFs (fallback content only)
  _redirects, robots.txt
studio/                     Sanity Studio (schemas in studio/schemaTypes)
scripts/generate-seed.mjs   builds studio/seed/content.ndjson from data.ts
wrangler.jsonc              Cloudflare Worker config (email binding, vars)
```

## Contact form

The form posts to `/api/contact`, which:

1. drops obvious bots (a hidden honeypot field),
2. checks the [Turnstile](https://developers.cloudflare.com/turnstile/) token
   with Cloudflare (replaces the old Google reCAPTCHA; usually invisible),
3. emails the enquiry to `CONTACT_TO` through the `EMAIL` `send_email` binding
   ([Cloudflare Email Service](https://developers.cloudflare.com/email-service/)),
   with Reply-To set to the visitor, so Parker's can just press reply.

There is no "Cloudflare Forms" product as such: this Worker route is the
Cloudflare equivalent of Netlify Forms. It's free on the Workers Free plan
because it only ever sends to one *verified* address (Parker's own inbox).

Settings:

| Name | Where | Value |
| --- | --- | --- |
| `CONTACT_TO` | `wrangler.jsonc` vars | `parkersfd@gmail.com` (must be a verified destination) |
| `CONTACT_FROM` | `wrangler.jsonc` vars | `website@parkersfd.co.uk` (domain must be onboarded to Email Sending) |
| `TURNSTILE_SECRET_KEY` | secret: `npx wrangler secret put TURNSTILE_SECRET_KEY` | from the Turnstile widget |
| `PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare **build** variable | from the Turnstile widget (public) |

Locally, `.dev.vars` (copy `.dev.vars.example`) uses Cloudflare's test keys,
and Wrangler writes "sent" emails to `.wrangler/tmp/email/` instead of sending.

## Moving from Gatsby/Netlify: runbook

Do these in order. Nothing changes for visitors until step 6.

### 1. Repository

This repo (`ChristianSanders17/ParkersfdAstro`, default branch `main`)
replaces the old Gatsby repo on Bitbucket (`christianjsanders/parkersgatsby`),
which keeps the Gatsby history. Nothing else to do here: once the new site
is live on Cloudflare, make the Bitbucket repo read-only (Repository
settings) rather than deleting it straight away.

### 2. Set up Sanity

1. `cd studio && npx sanity login`, then create the project:
   `npx sanity projects create "Parker's"` (or at sanity.io/manage). Use
   dataset `production`, **public**.
2. Put the project ID in `studio/.env` and in the root `.env`
   (`PUBLIC_SANITY_PROJECT_ID`). It's not secret: also replace
   `REPLACE_WITH_PROJECT_ID` in `studio/sanity.cli.ts` and
   `studio/sanity.config.ts` and commit it.
3. Import the existing content, photos and PDFs:

   ```bash
   node scripts/generate-seed.mjs
   cd studio && npm run import-seed
   ```
4. Deploy the Studio once by hand, choosing the hostname `parkersfd`:
   `npm run deploy`. Copy the `appId` it prints into
   `deployment` in `studio/sanity.cli.ts` and commit it.
5. Check `npm run build` at the root now says it's using Sanity content,
   then you can delete `public/files/` (the PDFs now live in Sanity).

### 3. Set up Cloudflare

1. **Add the domain** `parkersfd.co.uk` to Cloudflare (Free plan) and change
   the nameservers at the registrar when prompted. Check the DNS records
   Cloudflare imports, especially **MX records** for any existing email.
   Don't point `www` anywhere yet.
2. **Email:** Email → Email Routing → Destination addresses → add
   `parkersfd@gmail.com` and click the link in the verification email. Then
   Email → Email Sending → onboard `parkersfd.co.uk` (adds SPF/DKIM records)
   so the site can send from `website@parkersfd.co.uk`.
3. **Turnstile:** Turnstile → Add widget, hostnames `parkersfd.co.uk`,
   `www.parkersfd.co.uk` and the `*.workers.dev` preview host, mode
   *Managed*. Keep the site key and secret key handy.
4. **Worker:** Workers & Pages → Create → Import a repository → pick the
   `ParkersfdAstro` repo. Build command `npm run build`, deploy command
   `npx wrangler deploy`, production branch `main`. Build variables:
   `NODE_VERSION=24`, `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET=production`,
   `PUBLIC_TURNSTILE_SITE_KEY`.
5. Add the secret: Worker → Settings → Variables and secrets →
   `TURNSTILE_SECRET_KEY` (type *Secret*), or
   `npx wrangler secret put TURNSTILE_SECRET_KEY`.
6. Test on the `*.workers.dev` URL: the page, the PDFs, and send yourself a
   test enquiry from the form.

### 4. Rebuild when content is published

1. Cloudflare: Worker → Settings → Builds → **Deploy hooks** → create one for
   `main`.
2. Sanity (sanity.io/manage → API → Webhooks): POST to that URL on create,
   update and delete in `production`. Optional filter:
   `!(_id in path("drafts.**"))`.
3. Sanity → API → CORS origins: add `http://localhost:4321`, the
   `*.workers.dev` URL and `https://www.parkersfd.co.uk` (only needed for any
   browser-side requests later; builds don't need it).

### 5. GitHub settings

- Secrets and variables → Actions: secret `SANITY_AUTH_TOKEN` (Sanity API
  token with *Deploy Studio* permission) and variable `SANITY_PROJECT_ID`.
- Code security: turn on Dependabot alerts and security updates.
- Actions → *Deploy Sanity Studio* → Run workflow once to check the token.

### 6. Go live

1. Worker → Settings → Domains & Routes → add custom domains
   `www.parkersfd.co.uk` and `parkersfd.co.uk`, then redirect the apex to
   `www` (Rules → Redirect rules, or a Bulk Redirect).
2. Remove the domain from the Netlify site, then delete the Netlify site
   once you're happy (it also stops Netlify Forms).
3. Check: old PDF links (`/static/…pdf`) redirect to the Prices section, the
   form delivers to the inbox, and `/sitemap-index.xml` loads.
4. Submit the sitemap in Google Search Console.

## Notes

- **Beurre** (the "Parker's" script) is a MyFonts webfont. Its licence needs
  the MyFonts pageview counter, which the layout still loads.
- Fonts (Open Sans, Merriweather) are self-hosted via Fontsource, so there are
  no Google Fonts requests.
- The map embeds use Google Maps without an API key.
- `.npmrc` sets `ignore-scripts=true` (supply-chain hardening). If a package
  ever needs its install script, run `npm rebuild <pkg>` for it.
- Dependabot groups minor/patch updates twice a month; the *Check
  dependencies* workflow builds them and merges the green ones.
