import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Img } from '../components/Img'
import { Lightbox } from '../components/Lightbox'
import { findGallery, neighbors, setPath } from '../lib/data'
import { justify } from '../lib/justify'
import { NotFound } from './NotFound'

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    if (!ref.current) return
    setW(ref.current.clientWidth)
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

export function GalleryPage() {
  const { slug } = useParams()
  const g = findGallery(slug)
  const [params, setParams] = useSearchParams()
  const [ref, width] = useWidth<HTMLDivElement>()

  useEffect(() => {
    document.title = g ? `${g.title}, Zach Allia` : 'Not found, Zach Allia'
    return () => void (document.title = 'Zach Allia, Photographs')
  }, [g])

  const isOpen = params.has('p')
  const setOpen = useCallback(
    (i: number | null) =>
      setParams(i === null ? {} : { p: String(i + 1) }, { replace: isOpen && i !== null, preventScrollReset: true }),
    [setParams, isOpen],
  )
  const close = useCallback(() => setOpen(null), [setOpen])

  if (!g) return <NotFound />

  const open = params.has('p') ? Math.min(Math.max(parseInt(params.get('p')!) - 1 || 0, 0), g.photos.length - 1) : null

  const gap = width < 640 ? 6 : 12
  const target = width < 640 ? 220 : width < 1100 ? 340 : 440
  const rows = width ? justify(g.photos, width, target, gap) : []
  const { prev, next } = neighbors(g.slug)

  return (
    <article className="mx-auto max-w-[1600px] px-4 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 py-10 sm:py-16">
        <div>
          <Link to="/#work" className="text-[13px] uppercase tracking-[0.14em] text-muted hover:text-ink">
            Work
          </Link>
          <h1 className="mt-2 font-serif text-6xl leading-none tracking-tight sm:text-8xl">{g.title}</h1>
          {g.note && <p className="mt-3 font-serif text-2xl italic text-muted sm:text-3xl">{g.note}</p>}
        </div>
        <p className="text-[13px] tabular-nums text-muted">{g.photos.length} photographs</p>
      </header>

      <div ref={ref} className="flex flex-col" style={{ gap }} data-testid="grid">
        {rows.map((row, r) => (
          <div key={r} className="flex" style={{ gap, height: row.height }}>
            {row.items.map((i) => {
              const p = g.photos[i]
              return (
                <button
                  key={p.id}
                  onClick={() => setOpen(i)}
                  className="relative shrink-0 cursor-zoom-in overflow-hidden"
                  style={{ width: (p.w / p.h) * row.height }}
                  aria-label={`Open photograph ${i + 1} of ${g.photos.length}`}
                >
                  <Img photo={p} alt={`${g.title}, photograph ${i + 1}`} sizes={`${Math.ceil((p.w / p.h) * row.height)}px`} eager={r === 0} />
                </button>
              )
            })}
          </div>
        ))}
      </div>

      <nav className="mt-16 grid grid-cols-2 border-t border-ink py-6 sm:mt-24">
        <Link to={setPath(prev.slug)} className="group">
          <span className="block text-[12px] uppercase tracking-[0.14em] text-muted">Previous</span>
          <span className="font-serif text-3xl group-hover:italic sm:text-4xl">{prev.title}</span>
        </Link>
        <Link to={setPath(next.slug)} className="group text-right">
          <span className="block text-[12px] uppercase tracking-[0.14em] text-muted">Next</span>
          <span className="font-serif text-3xl group-hover:italic sm:text-4xl">{next.title}</span>
        </Link>
      </nav>

      {open !== null && (
        <Lightbox photos={g.photos} initial={open} title={g.title} onChange={setOpen} onClose={close} />
      )}
    </article>
  )
}
