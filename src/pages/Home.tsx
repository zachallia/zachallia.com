import { Link } from 'react-router-dom'
import { Img } from '../components/Img'
import { COLLECTIVE_URL, coverOf, galleries, hero } from '../lib/data'
import { LINKEDIN, SOCIAL } from '../lib/social'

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
            An archive of some of my photos. I don’t shoot anymore. More on{' '}
            <a href={SOCIAL[0].href} target="_blank" rel="noreferrer" className="text-ink underline decoration-1 underline-offset-4">
              Instagram
            </a>
            .
          </p>
        </div>
      </section>

      <section id="work" className="mx-auto max-w-[1600px] scroll-mt-20 px-4 pb-16 sm:px-8 sm:pb-24">
        <div className="mb-6 flex items-baseline justify-between border-t border-ink pt-3">
          <h2 className="text-[13px] font-medium uppercase tracking-[0.14em]">Work</h2>
          <span className="text-[13px] text-muted">{galleries.length} sets</span>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 sm:gap-x-6">
          {galleries.map((g, i) => (
            <li key={g.slug}>
              <Link to={`/${g.slug}`} className="group block" aria-label={`${g.title}, ${g.photos.length} photographs`}>
                <div className="aspect-[4/5] overflow-hidden">
                  <Img
                    photo={coverOf(g)}
                    alt=""
                    sizes="(min-width:768px) 33vw, 50vw"
                    className="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="w-6 text-[12px] tabular-nums text-muted">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-serif text-2xl leading-none group-hover:italic">{g.title}</span>
                  <span className="ml-auto text-[12px] tabular-nums text-muted">{g.photos.length}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="about" className="mx-auto max-w-[1600px] scroll-mt-20 px-4 pb-20 sm:px-8 sm:pb-32">
        <div className="mb-8 border-t border-ink pt-3">
          <h2 className="text-[13px] font-medium uppercase tracking-[0.14em]">About</h2>
        </div>
        <div className="grid gap-8 sm:grid-cols-12">
          <p className="font-serif text-3xl leading-tight sm:col-span-9 sm:text-5xl">
            I was an inaugural member of Sony’s{' '}
            <a href={COLLECTIVE_URL} target="_blank" rel="noreferrer" className="italic underline decoration-1 underline-offset-[6px] hover:decoration-2">
              α Imaging Collective
            </a>{' '}
            in 2016, worked with hundreds of clients, and made a lot of friends along the way.
          </p>
          <div className="space-y-4 self-end text-[15px] leading-relaxed text-muted sm:col-span-3">
            <p>
              I work in tech now. Find me on{' '}
              <a href={LINKEDIN} target="_blank" rel="noreferrer" className="text-ink underline decoration-1 underline-offset-4">
                LinkedIn
              </a>
              .
            </p>
            <p>Shot mostly on a Sony a7R III and a9, usually with a Sigma 24mm f/1.4.</p>
          </div>
        </div>
      </section>
    </>
  )
}
