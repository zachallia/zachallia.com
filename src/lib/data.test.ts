import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { galleries, hero, neighbors, srcSet, WIDTHS } from './data'

const pub = resolve(process.cwd(), 'public')

describe('gallery data', () => {
  it('has the curated sets in story order', () => {
    expect(galleries.map((g) => g.slug)).toEqual([
      'scotland', 'japan', 'animals', 'portraits', 'istria', 'bali', 'jordan', 'wedding',
      'mikeposner', 'peerspace', 'airbnb',
    ])
    expect(galleries.reduce((s, g) => s + g.photos.length, 0)).toBe(84)
  })

  it('has every image file on disk at every width', () => {
    for (const p of [hero, ...galleries.flatMap((g) => g.photos)])
      for (const w of WIDTHS) expect(existsSync(`${pub}/photos/${p.id}-${w}.webp`), `${p.id}-${w}`).toBe(true)
  })

  it('never advertises a srcset width larger than the source', () => {
    for (const p of galleries.flatMap((g) => g.photos))
      for (const part of srcSet(p).split(', ')) expect(parseInt(part.split(' ')[1])).toBeLessThanOrEqual(p.w)
  })

  it('picks each cover from its own set, with no photo used twice', () => {
    for (const g of galleries) expect(g.photos.map((p) => p.id)).toContain(g.cover)
    const ids = galleries.flatMap((g) => g.photos.map((p) => p.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('wraps neighbors around the ends', () => {
    expect(neighbors('scotland').prev.slug).toBe('airbnb')
    expect(neighbors('airbnb').next.slug).toBe('scotland')
  })
})
