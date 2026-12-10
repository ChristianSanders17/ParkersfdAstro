import {defineArrayMember, defineField, defineType} from 'sanity'
import {imageField, richText} from './shared'

const heading = defineField({name: 'heading', type: 'string', validation: (r) => r.required()})
const section = (name: string, title: string, fields: ReturnType<typeof defineField>[]) =>
  defineField({name, title, type: 'object', group: name, options: {collapsible: false}, fields})

export const homePage = defineType({
  name: 'homePage',
  title: 'Home page',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Top banner', default: true},
    {name: 'about', title: 'About'},
    {name: 'team', title: 'Team'},
    {name: 'services', title: 'Our service'},
    {name: 'prices', title: 'Prices'},
    {name: 'locations', title: 'Locations'},
    {name: 'transport', title: 'Transport'},
    {name: 'planning', title: 'Funeral plans'},
    {name: 'feedback', title: 'Feedback'},
    {name: 'contact', title: 'Contact'},
  ],
  fields: [
    section('hero', 'Top banner', [
      heading,
      defineField({name: 'lead', title: 'Intro sentence', type: 'text', rows: 3, validation: (r) => r.required()}),
      imageField('image', 'Background photo', 'A wide landscape photo works best.'),
    ]),
    section('about', 'About', [heading, richText('body', 'Text'), imageField('image', 'Photo')]),
    section('team', 'Team', [
      heading,
      defineField({name: 'tagline', type: 'string'}),
      richText('body', 'Text'),
      imageField('groupPhoto', 'Group photo'),
      defineField({
        name: 'members',
        title: 'Team members',
        type: 'array',
        of: [
          defineArrayMember({
            name: 'member',
            type: 'object',
            fields: [
              defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
              imageField('photo', 'Portrait photo'),
            ],
            preview: {select: {title: 'name', media: 'photo'}},
          }),
        ],
      }),
    ]),
    section('services', 'Our service', [heading, richText('body', 'Text')]),
    section('prices', 'Prices and documents', [
      heading,
      defineField({name: 'intro', type: 'string'}),
      defineField({
        name: 'documents',
        type: 'array',
        description: 'Upload a new PDF here to replace a price list. Drag to reorder.',
        of: [defineArrayMember({type: 'documentFile'})],
      }),
    ]),
    section('locations', 'Locations', [
      heading,
      defineField({name: 'intro', type: 'string'}),
      defineField({
        name: 'videoUrl',
        title: 'Tour video embed URL',
        type: 'url',
        description: 'An embeddable video link, e.g. https://streamable.com/e/…',
      }),
    ]),
    section('transport', 'Transport', [
      heading,
      richText('body', 'Text'),
      defineField({
        name: 'images',
        type: 'array',
        description: 'Up to three photos; the third is shown full width.',
        of: [imageField('image', 'Photo')],
        validation: (r) => r.max(3),
      }),
    ]),
    section('planning', 'Funeral plans', [
      heading,
      richText('body', 'Text'),
      defineField({name: 'brochure', title: 'Brochure (PDF)', type: 'documentFile'}),
      defineField({name: 'smallPrint', title: 'Regulatory small print', type: 'text', rows: 5}),
    ]),
    section('feedback', 'Feedback', [heading, defineField({name: 'intro', type: 'text', rows: 2})]),
    section('contact', 'Contact', [heading, defineField({name: 'intro', type: 'text', rows: 2})]),
  ],
  preview: {prepare: () => ({title: 'Home page'})},
})
