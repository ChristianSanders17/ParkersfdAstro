import {defineArrayMember, defineField, defineType} from 'sanity'
import {seoDescriptionField} from './shared'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  groups: [
    {name: 'contact', title: 'Contact details', default: true},
    {name: 'offices', title: 'Offices'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({name: 'name', title: 'Business name', type: 'string', group: 'contact', validation: (r) => r.required()}),
    defineField({name: 'strapline', type: 'string', group: 'contact', validation: (r) => r.required()}),
    defineField({name: 'phone', title: 'Phone number', type: 'string', group: 'contact', validation: (r) => r.required()}),
    defineField({name: 'email', type: 'string', group: 'contact', validation: (r) => r.required().email()}),
    defineField({name: 'facebookUrl', title: 'Facebook page', type: 'url', group: 'contact'}),
    defineField({
      name: 'offices',
      type: 'array',
      group: 'offices',
      of: [
        defineArrayMember({
          name: 'office',
          type: 'object',
          fields: [
            defineField({name: 'name', title: 'Town', type: 'string', validation: (r) => r.required()}),
            defineField({
              name: 'addressLines',
              title: 'Address',
              description: 'One line each: street, town, county, postcode (postcode last).',
              type: 'array',
              of: [{type: 'string'}],
              validation: (r) => r.required().min(2),
            }),
            defineField({name: 'note', type: 'string', description: 'Optional, e.g. "Please call for an appointment".'}),
            defineField({name: 'services', type: 'array', of: [{type: 'string'}]}),
            defineField({
              name: 'mapQuery',
              title: 'Map search',
              type: 'string',
              description: 'What to search for on Google Maps, e.g. the full address.',
              validation: (r) => r.required(),
            }),
          ],
          preview: {select: {title: 'name', subtitle: 'note'}},
        }),
      ],
    }),
    {...seoDescriptionField, group: 'seo', description: 'Default description for search engines. Aim for 120–155 characters.'},
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
