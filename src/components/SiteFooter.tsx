import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-mist/60">
      <div className="container-page grid gap-8 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-ink-soft">
            A transparency service proposal for <em>AI, Robots, Virtual Humans, and People</em> at Sungkyunkwan University.
          </p>
          <p className="mt-3 max-w-sm text-xs text-ink-soft">
            Prototype only. Provenance metadata, verification and moderation results in this demo are simulated. All
            accounts, companies and tools shown are fictional.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><Link className="hover:text-brand" to="/">About Reality Check</Link></li>
            <li><Link className="hover:text-brand" to="/demo">Interactive demo</Link></li>
            <li><Link className="hover:text-brand" to="/how-it-works">How it works</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Principles</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li>Transparency, not censorship</li>
            <li>Prevention over victim reporting</li>
            <li>Privacy and consent by design</li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
