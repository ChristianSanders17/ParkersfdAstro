import {defineField, defineType} from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'From', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'date',
      type: 'date',
      description: 'Only the month and year are shown. Newest appear first; undated ones go last.',
    }),
    defineField({
      name: 'text',
      title: 'Message',
      type: 'text',
      rows: 8,
      description: 'Leave a blank line between paragraphs.',
      validation: (r) => r.required(),
    }),
  ],
  orderings: [{title: 'Newest first', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]}],
  preview: {
    select: {title: 'name', subtitle: 'date', text: 'text'},
    prepare: ({title, subtitle, text}) => ({
      title,
      subtitle: [subtitle, text?.slice(0, 60)].filter(Boolean).join(' · '),
    }),
  },
})
