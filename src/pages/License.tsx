import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Turnstile } from '../components/Turnstile'
import { FORMSPREE_ID, LICENSING_ENABLED, TURNSTILE_SITE_KEY } from '../lib/config'
import { galleries, src, setPath } from '../lib/data'
import { NotFound } from './NotFound'

const USES = ['Editorial', 'Commercial / advertising', 'Personal / print', 'Something else']

function findPhoto(id: string | null) {
  if (!id) return null
  for (const g of galleries) {
    const p = g.photos.find((x) => x.id === id)
    if (p) return { gallery: g, photo: p, n: g.photos.indexOf(p) + 1 }
  }
  return null
}

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string }

export function License() {
  const [params] = useSearchParams()
  const found = findPhoto(params.get('photo'))
  const [token, setToken] = useState<string | null>(null)
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [reset, setReset] = useState(0)

  useEffect(() => {
    document.title = 'Licensing, Zach Allia'
    return () => void (document.title = 'Zach Allia, Photographs')
  }, [])

  if (!LICENSING_ENABLED) return <NotFound />

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!token) return
    const form = new FormData(e.currentTarget)
    if (form.get('_gotcha')) return setState({ kind: 'sent' }) // bots fill hidden fields; pretend it worked
    const body = {
      name: String(form.get('name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      organization: String(form.get('organization') ?? '').trim(),
      use: String(form.get('use') ?? ''),
      message: String(form.get('message') ?? '').trim(),
      photo: found ? `${found.gallery.title} #${found.n} (${found.photo.id}) https://zachallia.com${setPath(found.gallery.slug)}?p=${found.n}` : 'not specified',
      _subject: found ? `Licensing: ${found.gallery.title} #${found.n}` : 'Licensing inquiry',
      _replyto: String(form.get('email') ?? '').trim(),
      'cf-turnstile-response': token,
    }
    setState({ kind: 'sending' })
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) return setState({ kind: 'sent' })
      const data = (await res.json().catch(() => null)) as { errors?: { message: string }[] } | null
      setState({ kind: 'error', message: data?.errors?.map((x) => x.message).join(' ') || 'Something went wrong. Try again in a minute.' })
    } catch {
      setState({ kind: 'error', message: 'Could not reach the form service. Check your connection and try again.' })
    }
    setReset((n) => n + 1) // tokens are single-use
  }

  const field = 'mt-1 block w-full border border-rule bg-transparent px-3 py-2.5 text-base outline-none focus:border-ink'
  const label = 'block text-[13px] uppercase tracking-[0.12em] text-muted'

  return (
    <article className="mx-auto grid max-w-[1600px] gap-10 px-4 py-10 sm:px-8 sm:py-16 lg:grid-cols-12">
      <header className="lg:col-span-5">
        <h1 className="font-serif text-6xl leading-none tracking-tight sm:text-7xl">Licensing</h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
          Want to use one of these photos? Tell me where and how, and I’ll get back to you.
        </p>
        {found && (
          <figure className="mt-8 max-w-md">
            <img src={src(found.photo.id, 800)} alt="" className="w-full" style={{ backgroundColor: found.photo.color }} />
            <figcaption className="mt-2 text-[13px] text-muted">
              <Link to={`${setPath(found.gallery.slug)}?p=${found.n}`} className="underline underline-offset-4">
                {found.gallery.title}, #{found.n}
              </Link>
            </figcaption>
          </figure>
        )}
      </header>

      <div className="lg:col-span-6 lg:col-start-7">
        {state.kind === 'sent' ? (
          <div role="status" className="border-t border-ink pt-6">
            <p className="font-serif text-4xl">Thanks, got it.</p>
            <p className="mt-3 text-lg text-muted">I’ll reply to the email you gave.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5 border-t border-ink pt-6" noValidate={false}>
            <label className="block">
              <span className={label}>Name</span>
              <input name="name" required maxLength={120} autoComplete="name" className={field} />
            </label>
            <label className="block">
              <span className={label}>Email</span>
              <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
            </label>
            <label className="block">
              <span className={label}>Company or publication (optional)</span>
              <input name="organization" maxLength={200} autoComplete="organization" className={field} />
            </label>
            <label className="block">
              <span className={label}>Use</span>
              <select name="use" required defaultValue="" className={field}>
                <option value="" disabled>Choose one</option>
                {USES.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={label}>Details</span>
              <textarea name="message" required minLength={10} maxLength={4000} rows={5} className={field} placeholder="Where it will run, size, dates, budget if you have one." />
            </label>
            {/* honeypot: hidden from people, irresistible to bots */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Leave this empty
                <input name="_gotcha" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <Turnstile siteKey={TURNSTILE_SITE_KEY} onToken={setToken} resetSignal={reset} />
            {state.kind === 'error' && (
              <p role="alert" className="text-[15px] text-red-800">
                {state.message}
              </p>
            )}
            <button
              type="submit"
              disabled={!token || state.kind === 'sending'}
              className="bg-ink px-6 py-3 text-[15px] text-paper transition-opacity disabled:opacity-40"
            >
              {state.kind === 'sending' ? 'Sending…' : 'Send'}
            </button>
          </form>
        )}
      </div>
    </article>
  )
}
