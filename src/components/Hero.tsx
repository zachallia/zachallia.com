import { useEffect, useState } from 'react'
import { galleries, hero, type Photo, src, srcSet } from '../lib/data'

// wide shots that survive a 21:9 desktop crop and a 4:5 phone crop;
// x is the horizontal focal point used for the phone crop
const PICKS: { id: string; x: number }[] = [
  { id: 'hero', x: 50 },
  { id: 'japan-03', x: 50 },
  { id: 'scotland-13', x: 45 },
  { id: 'japan-07', x: 50 },
  { id: 'scotland-04', x: 32 },
  { id: 'jordan-02', x: 40 },
  { id: 'jordan-08', x: 62 },
]

const byId = new Map<string, Photo>([[hero.id, hero], ...galleries.flatMap((g) => g.photos.map((p) => [p.id, p] as const))])
export const HERO_SLIDES = PICKS.map((p) => ({ ...p, photo: byId.get(p.id)! }))

const INTERVAL = 7000

export function Hero() {
  const n = HERO_SLIDES.length
  const [i, setI] = useState(() => Math.floor(Math.random() * n))
  const [seen, setSeen] = useState(() => new Set([i]))

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      if (document.hidden) return
      setI((cur) => {
        const next = (cur + 1) % n
        setSeen((s) => (s.has(next) ? s : new Set(s).add(next)))
        return next
      })
    }, INTERVAL)
    return () => clearInterval(t)
  }, [n])

  // fetch the upcoming slide ahead of its fade
  useEffect(() => {
    const next = HERO_SLIDES[(i + 1) % n].photo
    new Image().src = src(next.id, 1600)
  }, [i, n])

  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-ink sm:aspect-[3/2] lg:aspect-[21/9]" data-testid="hero">
      {HERO_SLIDES.map((s, k) =>
        seen.has(k) ? (
          <img
            key={s.id}
            src={src(s.photo.id, 1600)}
            srcSet={srcSet(s.photo)}
            sizes="100vw"
            alt=""
            aria-hidden={k !== i}
            fetchPriority={k === i ? 'high' : 'low'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ease-in-out ${k === i ? 'opacity-100' : 'opacity-0'}`}
            style={{ objectPosition: `${s.x}% 50%`, backgroundColor: s.photo.color }}
          />
        ) : null,
      )}
    </div>
  )
}
