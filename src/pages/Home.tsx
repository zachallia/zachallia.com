import { Link } from 'react-router-dom'
import { Img } from '../components/Img'
import { coverOf, galleries, groups, hero } from '../lib/data'

export function Home() {
  return (
    <>
      <section className="mx-auto max-w-[1600px] px-4 pt-6 sm:px-8 sm:pt-10">
        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[3/2] lg:aspect-[21/9]">
          <Img photo={hero} alt="" sizes="100vw" eager />
        </div>
        <div className="grid gap-6 py-12 sm:grid-cols-12 sm:py-20">
          <h1 className="font-serif text-5xl leading-[0.95] tracking-tight sm:col-span-7 sm:text-7xl lg:text-8xl">
            People, places, <em>&amp; puppies.</em>
          </h1>
          <p className="max-w-md self-end text-[15px] leading-relaxed text-muted sm:col-span-4 sm:col-start-9">
            An archive of photographs I made before putting the camera down: travel, portraits, weddings,
            a lot of dogs, and shoots for Mike Posner, Airbnb, and Peerspace.
          </p>
        </div>
      </section>

      {groups.map((grp) => {
        const list = galleries.filter((g) => g.group === grp.key)
        return (
          <section key={grp.key} id={grp.key} className="mx-auto max-w-[1600px] scroll-mt-20 px-4 pb-16 sm:px-8 sm:pb-24">
            <div className="mb-6 flex items-baseline justify-between border-t border-ink pt-3">
              <h2 className="text-[13px] font-medium uppercase tracking-[0.14em]">{grp.label}</h2>
              <span className="text-[13px] text-muted">{list.length} sets</span>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 sm:gap-x-6">
              {list.map((g) => {
                const n = galleries.indexOf(g) + 1
                const cover = coverOf(g)
                return (
                  <li key={g.slug}>
                    <Link to={`/${g.slug}`} className="group block" aria-label={`${g.title}, ${g.photos.length} photographs`}>
                      <div className="aspect-[4/5] overflow-hidden">
                        <Img
                          photo={cover}
                          alt=""
                          sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw"
                          className="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="mt-3 flex items-baseline gap-3">
                        <span className="w-6 text-[12px] tabular-nums text-muted">{String(n).padStart(2, '0')}</span>
                        <span className="font-serif text-2xl leading-none group-hover:italic">{g.title}</span>
                        <span className="ml-auto text-[12px] tabular-nums text-muted">{g.photos.length}</span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </>
  )
}
