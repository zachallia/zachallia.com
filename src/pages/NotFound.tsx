import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="mx-auto max-w-[1600px] px-4 py-32 sm:px-8">
      <h1 className="font-serif text-6xl">Nothing here.</h1>
      <Link to="/" className="mt-6 inline-block text-[13px] underline underline-offset-4">Back to the photographs</Link>
    </div>
  )
}
