import {homePage} from './homePage'
import {siteSettings} from './siteSettings'
import {testimonial} from './testimonial'
import {documentFile} from './shared'

export const schemaTypes = [siteSettings, homePage, testimonial, documentFile]

/** Documents there is exactly one of, at a fixed _id (the site queries these ids). */
export const SINGLETONS = [
  {id: 'homePage', type: 'homePage', title: 'Home page'},
  {id: 'siteSettings', type: 'siteSettings', title: 'Site settings'},
]
