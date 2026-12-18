// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Live domain: canonicals and the sitemap are built from this, so preview
  // copies on *.workers.dev still point search engines at the real site.
  site: 'https://www.parkersfd.co.uk',
  // Pages are prerendered at build time (content comes from Sanity then).
  // Only the contact form endpoint (src/pages/api/contact.ts) runs on demand.
  output: 'static',
  adapter: cloudflare({
    // Images are optimised at build time; we don't need the Images binding.
    imageService: 'compile',
  }),
  // No Astro sessions are used, so don't make Cloudflare provision a KV namespace.
  session: false,
  // Put the (small) CSS straight into each page instead of separate files,
  // so the browser can start drawing without waiting on extra requests.
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap({ filter: (page) => !page.includes('/thank-you') })],
  image: {
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },
});
