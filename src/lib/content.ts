import type { ImageMetadata } from 'astro';
import { createClient } from '@sanity/client';
import * as fallback from '../content/data';
import type {
  HomePage,
  SeedFile,
  SeedImage,
  SiteSettings,
  Testimonial,
} from '../content/types';

/** An image ready to render: either a local asset or a Sanity image. */
export type Img =
  | { kind: 'local'; src: ImageMetadata; alt: string }
  | {
      kind: 'sanity';
      // The raw Sanity image object (asset ref + crop/hotspot) for the URL builder.
      source: { asset: { _ref?: string; _id?: string }; crop?: unknown; hotspot?: unknown };
      alt: string;
      width: number;
      height: number;
      lqip?: string;
    };

export interface Doc {
  title: string;
  url: string;
}

export interface SiteContent {
  settings: SiteSettings;
  home: HomePage<Img, Doc>;
  testimonials: Testimonial[];
  source: 'sanity' | 'fallback';
}

export const sanityConfig = {
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID as string | undefined,
  dataset: (import.meta.env.PUBLIC_SANITY_DATASET as string | undefined) || 'production',
};

let cached: Promise<SiteContent> | undefined;

/** All site content. Fetched once per build. */
export function getContent(): Promise<SiteContent> {
  if (!cached) {
    console.info(
      sanityConfig.projectId
        ? `[content] Using Sanity content (${sanityConfig.projectId}/${sanityConfig.dataset})`
        : '[content] No PUBLIC_SANITY_PROJECT_ID set: using fallback content from src/content/data.ts',
    );
    cached = sanityConfig.projectId ? fromSanity(sanityConfig.projectId) : Promise.resolve(fromFallback());
  }
  return cached;
}

// --- Fallback (bundled content in src/content/data.ts) -------------------------

const localImages = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/*.{png,jpg,jpeg,webp}',
  { eager: true },
);

function localImage(img: SeedImage): Img {
  const mod = localImages[`/src/assets/images/${img.file}`];
  if (!mod) throw new Error(`Missing image src/assets/images/${img.file}`);
  return { kind: 'local', src: mod.default, alt: img.alt };
}

const localDoc = (d: SeedFile): Doc => ({ title: d.title, url: `/files/${d.file}` });

function fromFallback(): SiteContent {
  const h = fallback.home;
  return {
    source: 'fallback',
    settings: fallback.settings,
    testimonials: sortTestimonials(fallback.testimonials),
    home: {
      ...h,
      hero: { ...h.hero, image: localImage(h.hero.image) },
      about: { ...h.about, image: localImage(h.about.image) },
      team: {
        ...h.team,
        groupPhoto: localImage(h.team.groupPhoto),
        members: h.team.members.map((m) => ({ name: m.name, photo: localImage(m.photo) })),
      },
      prices: { ...h.prices, documents: h.prices.documents.map(localDoc) },
      transport: { ...h.transport, images: h.transport.images.map(localImage) },
      planning: {
        ...h.planning,
        brochure: h.planning.brochure && localDoc(h.planning.brochure),
      },
    },
  };
}

/** Newest first; undated testimonials go last, in their existing order. */
function sortTestimonials(list: Testimonial[]): Testimonial[] {
  return list
    .map((t, i) => ({ t, i }))
    .sort((a, b) => (b.t.date ?? '').localeCompare(a.t.date ?? '') || a.i - b.i)
    .map(({ t }) => t);
}

// --- Sanity ------------------------------------------------------------------

const IMAGE = `{
  ...,
  "alt": coalesce(alt, ""),
  "dims": asset->metadata.dimensions,
  "lqip": asset->metadata.lqip
}`;
const FILE = `{ title, "url": file.asset->url }`;

const QUERY = `{
  "settings": *[_id == "siteSettings"][0],
  "home": *[_id == "homePage"][0]{
    ...,
    hero{ ..., image${IMAGE} },
    about{ ..., image${IMAGE} },
    team{ ..., groupPhoto${IMAGE}, members[]{ name, photo${IMAGE} } },
    prices{ ..., documents[]${FILE} },
    transport{ ..., images[]${IMAGE} },
    planning{ ..., brochure${FILE} }
  },
  "testimonials": *[_type == "testimonial" && !(_id in path("drafts.**"))]
    | order(coalesce(date, "0000") desc, _createdAt asc){ name, date, text }
}`;

type RawImage = {
  asset: { _ref: string };
  crop?: unknown;
  hotspot?: unknown;
  alt: string;
  dims?: { width: number; height: number };
  lqip?: string;
};

function sanityImage(raw: RawImage | undefined): Img {
  if (!raw?.asset) {
    // Keep the build going if an editor removes an image; show the rose instead.
    return localImage({ file: 'rose.png', alt: '' });
  }
  return {
    kind: 'sanity',
    source: { asset: raw.asset, crop: raw.crop, hotspot: raw.hotspot },
    alt: raw.alt,
    width: raw.dims?.width ?? 1600,
    height: raw.dims?.height ?? 1200,
    lqip: raw.lqip,
  };
}

async function fromSanity(projectId: string): Promise<SiteContent> {
  const client = createClient({
    projectId,
    dataset: sanityConfig.dataset,
    apiVersion: '2025-02-19',
    useCdn: false, // build-time fetch: always get the latest published content
    perspective: 'published',
  });
  const data = await client.fetch(QUERY);
  if (!data.settings || !data.home) {
    throw new Error(
      `Sanity project ${projectId}/${sanityConfig.dataset} has no siteSettings or homePage document. ` +
        'Import studio/seed/content.ndjson first (see README).',
    );
  }
  const h = data.home;
  const docs = (list: { title: string; url: string }[] = []) => list.filter((d) => d?.url);
  return {
    source: 'sanity',
    settings: { ...data.settings, offices: data.settings.offices ?? [] },
    testimonials: data.testimonials ?? [],
    home: {
      ...h,
      hero: { ...h.hero, image: sanityImage(h.hero?.image) },
      about: { ...h.about, image: sanityImage(h.about?.image) },
      team: {
        ...h.team,
        groupPhoto: sanityImage(h.team?.groupPhoto),
        members: (h.team?.members ?? []).map((m: { name: string; photo: RawImage }) => ({
          name: m.name,
          photo: sanityImage(m.photo),
        })),
      },
      prices: { ...h.prices, documents: docs(h.prices?.documents) },
      transport: { ...h.transport, images: (h.transport?.images ?? []).map(sanityImage) },
      planning: { ...h.planning, brochure: h.planning?.brochure?.url ? h.planning.brochure : undefined },
    },
  };
}
