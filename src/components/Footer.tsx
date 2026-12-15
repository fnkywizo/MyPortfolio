import { site } from '../site.config'

export function Footer() {
  return (
    <footer className="gutter mt-24 border-t border-line py-6">
      <div className="mono flex flex-col gap-3 text-mute sm:flex-row sm:items-center sm:justify-between">
        <p>
          Made with curiosity. <span aria-hidden="true">·</span> © {new Date().getFullYear()} anzhu.mov
        </p>
        <p className="flex gap-6">
          <a href={site.instagram} target="_blank" rel="noreferrer" className="transition-colors hover:text-paper">
            Instagram
          </a>
          <a href={`mailto:${site.email}`} className="transition-colors hover:text-paper">
            Email
          </a>
        </p>
      </div>
    </footer>
  )
}
