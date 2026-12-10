// Shapes shared by the bundled fallback content (data.ts), the Sanity query
// (lib/content.ts) and the seed generator (scripts/generate-seed.mjs).

/** A Portable Text block, the same shape Sanity stores rich text in. */
export interface PTSpan {
  _type: 'span';
  _key: string;
  text: string;
  marks: string[];
}
export interface PTBlock {
  _type: 'block';
  _key: string;
  style: 'normal' | 'h3' | 'h4';
  listItem?: 'bullet' | 'number';
  level?: number;
  markDefs: { _type: 'link'; _key: string; href: string }[];
  children: PTSpan[];
}
export type RichText = PTBlock[];

/**
 * An image reference in the seed data: `file` is a filename in
 * src/assets/images. Once loaded from Sanity it becomes a Sanity image object.
 */
export interface SeedImage {
  file: string;
  alt: string;
}

/** A downloadable document. `file` is a filename in public/files. */
export interface SeedFile {
  title: string;
  file: string;
}

export interface Office {
  name: string;
  addressLines: string[];
  note?: string;
  services: string[];
  /** What to search for on Google Maps, e.g. "Parkers Funeral Directors". */
  mapQuery: string;
}

export interface Testimonial {
  name: string;
  /** ISO date (YYYY-MM-DD). Only month and year are shown. */
  date?: string;
  text: string;
}

export interface SiteSettings {
  name: string;
  strapline: string;
  phone: string;
  email: string;
  facebookUrl: string;
  seoDescription: string;
  offices: Office[];
}

export interface HomePage<Img = SeedImage, Doc = SeedFile> {
  hero: { heading: string; lead: string; image: Img };
  about: { heading: string; body: RichText; image: Img };
  team: {
    heading: string;
    tagline: string;
    body: RichText;
    groupPhoto: Img;
    members: { name: string; photo: Img }[];
  };
  services: { heading: string; body: RichText };
  prices: { heading: string; intro: string; documents: Doc[] };
  locations: { heading: string; intro: string; videoUrl: string };
  transport: { heading: string; body: RichText; images: Img[] };
  planning: {
    heading: string;
    body: RichText;
    brochure?: Doc;
    smallPrint: string;
  };
  feedback: { heading: string; intro: string };
  contact: { heading: string; intro: string };
}
