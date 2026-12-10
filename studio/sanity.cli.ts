import {defineCliConfig} from 'sanity/cli'

// Project ID: set SANITY_STUDIO_PROJECT_ID in studio/.env (see .env.example)
// until it's filled in below. It isn't secret; commit it once known.
const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'REPLACE_WITH_PROJECT_ID'
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

export default defineCliConfig({
  api: {projectId, dataset},
  // Hosted at https://parkersfd.sanity.studio (hostname chosen on first deploy).
  // After the first `npm run deploy`, add the appId it prints here so CI
  // deploys to the same Studio:  deployment: {appId: '...', autoUpdates: true}
  // autoUpdates: the hosted Studio loads the core `sanity` package from
  // Sanity's CDN (minor/patch releases) instead of the copy in our lockfile.
  // Plugins and our own code still come from the lockfile.
  deployment: {autoUpdates: true},
})
