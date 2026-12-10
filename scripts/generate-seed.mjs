// Builds studio/seed/content.ndjson from src/content/data.ts, ready for
//   cd studio && npx sanity dataset import seed/content.ndjson production
// Images and PDFs are uploaded as Sanity assets during the import
// (`_sanityAsset` with absolute file:// paths, so the file isn't committed).
//
// Run with Node 22.18+ (it imports the .ts data file directly).

import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { settings, home, testimonials } = await import(
  pathToFileURL(resolve(root, 'src/content/data.ts')).href
);

let n = 0;
const key = () => `seed${(n++).toString(36)}`;

function asset(kind, path) {
  if (!existsSync(path)) throw new Error(`Missing file: ${path}`);
  return `${kind}@${pathToFileURL(path).href}`;
}
const image = (img) => ({
  _type: 'image',
  _sanityAsset: asset('image', resolve(root, 'src/assets/images', img.file)),
  alt: img.alt,
});
const file = (doc) => ({
  _type: 'documentFile',
  _key: key(),
  title: doc.title,
  file: { _type: 'file', _sanityAsset: asset('file', resolve(root, 'public/files', doc.file)) },
});

const withoutKey = ({ _key, ...rest }) => rest;

const docs = [
  {
    _id: 'siteSettings',
    _type: 'siteSettings',
    ...settings,
    offices: settings.offices.map((o) => ({ _type: 'office', _key: key(), ...o })),
  },
  {
    _id: 'homePage',
    _type: 'homePage',
    ...home,
    hero: { ...home.hero, image: image(home.hero.image) },
    about: { ...home.about, image: image(home.about.image) },
    team: {
      ...home.team,
      groupPhoto: image(home.team.groupPhoto),
      members: home.team.members.map((m) => ({ _type: 'member', _key: key(), name: m.name, photo: image(m.photo) })),
    },
    prices: { ...home.prices, documents: home.prices.documents.map(file) },
    transport: { ...home.transport, images: home.transport.images.map((i) => ({ ...image(i), _key: key() })) },
    planning: {
      ...home.planning,
      brochure: home.planning.brochure && withoutKey(file(home.planning.brochure)),
    },
  },
  ...testimonials.map((t, i) => ({
    _id: `testimonial-${String(i + 1).padStart(2, '0')}`,
    _type: 'testimonial',
    name: t.name,
    ...(t.date ? { date: t.date } : {}),
    text: t.text,
  })),
];

const out = resolve(root, 'studio/seed/content.ndjson');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, docs.map((d) => JSON.stringify(d)).join('\n') + '\n');
console.log(`Wrote ${docs.length} documents to ${out}`);
