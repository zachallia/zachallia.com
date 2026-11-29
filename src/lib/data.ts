import raw from '../data/galleries.json'

export type Photo = { id: string; w: number; h: number; color: string }
export type Gallery = { slug: string; title: string; note?: string; cover: string; photos: Photo[] }

export const hero = raw.hero as Photo
export const COLLECTIVE_URL = 'https://alphauniverse.com/stories/the-alpha-imaging-collective/'

export const galleries = raw.galleries as Gallery[]

export const WIDTHS = [800, 1600, 2400] as const

export function src(id: string, w: (typeof WIDTHS)[number] = 1600) {
  return `/photos/${id}-${w}.webp`
}

export function srcSet(p: Photo) {
  return WIDTHS.filter((w, i) => i === 0 || w <= p.w + 1)
    .map((w) => `${src(p.id, w)} ${Math.min(w, p.w)}w`)
    .join(', ')
}

export function coverOf(g: Gallery) {
  return g.photos.find((p) => p.id === g.cover) ?? g.photos[0]
}

/** canonical path for a set; the trailing slash lets the host serve its prerendered page */
export function setPath(slug: string) {
  return `/${slug}/`
}

export function findGallery(slug: string | undefined) {
  return galleries.find((g) => g.slug === slug)
}

export function neighbors(slug: string) {
  const i = galleries.findIndex((g) => g.slug === slug)
  const n = galleries.length
  return { prev: galleries[(i - 1 + n) % n], next: galleries[(i + 1) % n] }
}
