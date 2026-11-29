import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LICENSING_ENABLED } from '../lib/config'
import { type Photo, src, srcSet } from '../lib/data'

type Props = { photos: Photo[]; initial: number; title: string; onChange: (i: number) => void; onClose: () => void }

export function Lightbox({ photos, initial, title, onChange, onClose }: Props) {
  // the lightbox owns the index; the URL is a write-only mirror, so slow
  // navigations can never rewind it mid key-repeat
  const [index, setIndex] = useState(initial)
  const n = photos.length
  const p = photos[index]
  const go = useCallback((d: number) => setIndex((i) => (i + d + n) % n), [n])
  const first = useRef(true)
  const closed = useRef(false)
  const close = useCallback(() => {
    closed.current = true
    onClose()
  }, [onClose])
  useEffect(() => {
    if (first.current) return void (first.current = false)
    // a URL sync landing after close would reopen the lightbox
    if (!closed.current) onChange(index)
  }, [index, onChange])
  const closeRef = useRef<HTMLButtonElement>(null)
  const touch = useRef<number | null>(null)

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      prevFocus?.focus()
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, close])

  // warm the neighbors so arrowing feels instant
  useEffect(() => {
    for (const d of [1, -1]) new Image().src = src(photos[(index + d + n) % n].id, 1600)
  }, [index, n, photos])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title}, photograph ${index + 1} of ${n}`}
      className="fixed inset-0 z-50 flex flex-col bg-ink text-paper"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return
        const dx = e.changedTouches[0].clientX - touch.current
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
        touch.current = null
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-[13px] sm:px-8">
        <span className="font-serif text-xl">{title}</span>
        <span className="tabular-nums text-paper/60" data-testid="counter">
          {index + 1} / {n}
        </span>
        <button ref={closeRef} onClick={close} className="px-2 py-1 hover:text-paper/70" aria-label="Close">
          Close
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-20 sm:pb-8">
        <img
          key={p.id}
          src={src(p.id, 1600)}
          srcSet={srcSet(p)}
          sizes="100vw"
          alt={`${title}, photograph ${index + 1}`}
          className="max-h-full max-w-full object-contain"
          style={{ aspectRatio: `${p.w}/${p.h}`, backgroundColor: p.color }}
        />
        <button
          onClick={() => go(-1)}
          aria-label="Previous photograph"
          className="absolute inset-y-0 left-0 w-1/3 cursor-w-resize sm:w-20"
        >
          <span className="hidden text-2xl text-paper/60 sm:inline">←</span>
        </button>
        <button
          onClick={() => go(1)}
          aria-label="Next photograph"
          className="absolute inset-y-0 right-0 w-1/3 cursor-e-resize sm:w-20"
        >
          <span className="hidden text-2xl text-paper/60 sm:inline">→</span>
        </button>
      </div>
      {LICENSING_ENABLED && (
        <div className="flex justify-center px-4 pb-4 text-[13px] sm:pb-5">
          <Link to={`/license?photo=${p.id}`} onClick={() => (closed.current = true)} className="text-paper/60 underline-offset-4 hover:text-paper hover:underline">
            License this photo
          </Link>
        </div>
      )}
    </div>
  )
}
