// Secrets aren't in wrangler.jsonc, so `wrangler types` only sees them when a
// local .dev.vars exists. Declare them here so CI and Cloudflare builds
// type-check too. Set them with: npx wrangler secret put <NAME>
declare namespace Cloudflare {
  interface Env {
    TURNSTILE_SECRET_KEY: string;
  }
}
