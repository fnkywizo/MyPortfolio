import { PageMeta } from '../components/PageMeta'
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="page-enter gutter py-24 md:py-40">
      <PageMeta
        title="Not found — anzhu.mov"
        description="This frame is not in the archive."
        path="/404"
        noindex
      />
      <p className="mono text-mute">404</p>
      <h1 className="mt-2 font-serif text-6xl leading-none md:text-9xl">Out of frame.</h1>
      <p className="mt-6 max-w-sm text-[15px] text-mute">That page isn't in the archive.</p>
      <div className="mono mt-8 flex gap-6">
        <Link href="/" className="border-b border-accent pb-0.5 hover:text-accent">Home</Link>
        <Link href="/work" className="border-b border-accent pb-0.5 hover:text-accent">Work</Link>
        <Link href="/dump" className="border-b border-accent pb-0.5 hover:text-accent">Dump</Link>
      </div>
    </div>
  )
}
