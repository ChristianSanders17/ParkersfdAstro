import type {StructureResolver} from 'sanity/structure'
import {CogIcon} from '@sanity/icons/Cog'
import {HomeIcon} from '@sanity/icons/Home'
import {CommentIcon} from '@sanity/icons/Comment'
import {SINGLETONS} from './schemaTypes'

const icons = {siteSettings: CogIcon, homePage: HomeIcon} as const

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      // Singletons open straight into their one document, at a fixed _id.
      ...SINGLETONS.map(({id, type, title}) =>
        S.listItem()
          .title(title)
          .id(id)
          .icon(icons[type as keyof typeof icons])
          .child(S.document().schemaType(type).documentId(id).title(title)),
      ),
      S.divider(),
      S.documentTypeListItem('testimonial')
        .title('Testimonials')
        .icon(CommentIcon),
    ])
