import {defineCliConfig} from 'sanity/cli'

// Project ID and dataset aren't secret. SANITY_STUDIO_PROJECT_ID / _DATASET
// in studio/.env can override them (e.g. to try a test dataset).
const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'urtr0soc'
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

export default defineCliConfig({
  api: {projectId, dataset},
  // Hosted at https://parkersfd.sanity.studio. appId ties deploys (local and
  // from GitHub Actions) to that Studio.
  // autoUpdates: the hosted Studio loads the core `sanity` package from
  // Sanity's CDN (minor/patch releases) instead of the copy in our lockfile.
  // Plugins and our own code still come from the lockfile.
  deployment: {appId: 'db81zhj90ssc3fv0inmc3wtt', autoUpdates: true},
})
