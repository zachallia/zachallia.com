import { useCallback, useState } from 'react'
import { type Photo, src, srcSet } from '../lib/data'

type Props = { photo: Photo; alt: string; sizes: string; eager?: boolean; className?: string }

export function Img({ photo, alt, sizes, eager, className = '' }: Props) {
  const [loaded, setLoaded] = useState(false)
  // an image served from cache can be complete before onLoad is wired up
  const ref = useCallback((el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth) setLoaded(true)
  }, [])
  return (
    <img
      ref={ref}
      src={src(photo.id, 1600)}
      srcSet={srcSet(photo)}
      sizes={sizes}
      width={photo.w}
      height={photo.h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      style={{ backgroundColor: photo.color }}
      className={`block h-full w-full object-cover transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  )
}
