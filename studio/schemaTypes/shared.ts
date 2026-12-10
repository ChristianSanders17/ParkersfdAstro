import {defineArrayMember, defineField, defineType} from 'sanity'

/** Rich text: paragraphs, a subheading, bullet lists, bold/italic and links. */
export const richText = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'block',
        styles: [
          {title: 'Paragraph', value: 'normal'},
          {title: 'Subheading', value: 'h3'},
        ],
        lists: [{title: 'Bullets', value: 'bullet'}],
        marks: {
          decorators: [
            {title: 'Bold', value: 'strong'},
            {title: 'Italic', value: 'em'},
          ],
          annotations: [
            {
              name: 'link',
              type: 'object',
              title: 'Link',
              fields: [
                defineField({
                  name: 'href',
                  type: 'string',
                  title: 'Link to',
                  description: 'A full URL (https://…), a page path (/#contact), or mailto:/tel:',
                  validation: (r) =>
                    r.required().custom((v) =>
                      !v || /^(https?:\/\/|\/|#|mailto:|tel:)/.test(v)
                        ? true
                        : 'Start with https://, /, #, mailto: or tel:',
                    ),
                }),
              ],
            },
          ],
        },
      }),
    ],
  })

/** An image with required alt text and hotspot cropping. */
export const imageField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: 'image',
    options: {hotspot: true},
    fields: [
      defineField({
        name: 'alt',
        title: 'Description (alt text)',
        type: 'string',
        description: 'Describe the photo for people using screen readers.',
        validation: (r) => r.required(),
      }),
    ],
    validation: (r) => r.required(),
  })

/** A downloadable PDF with a title. */
export const documentFile = defineType({
  name: 'documentFile',
  title: 'Document',
  type: 'object',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'file',
      type: 'file',
      options: {accept: 'application/pdf'},
      validation: (r) => r.required(),
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'file.asset.originalFilename'}},
})

export const seoDescriptionField = defineField({
  name: 'seoDescription',
  title: 'Search engine description',
  type: 'text',
  rows: 3,
  description:
    'Shown under the page title in Google results. Aim for 120–155 characters.',
  validation: (r) => r.max(160).warning('Over 160 characters: search engines will cut it off.'),
})
