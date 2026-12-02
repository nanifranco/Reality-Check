import { SlidersHorizontal } from 'lucide-react'
import { useDemo } from '../context/DemoContext'
import { LogoMark } from './Logo'

function Toggle({
  checked,
  onChange,
  label,
  description,
  id,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description: string
  id: string
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4 rounded-xl px-3 py-3 hover:bg-mist">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="mt-0.5 block text-xs text-ink-soft">{description}</span>
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="h-6 w-11 rounded-full bg-line transition-colors peer-checked:bg-brand peer-focus-visible:outline-3 peer-focus-visible:outline-sky" />
        <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  )
}

export function FeedPreferencesPanel({
  hiddenCount,
  highlight,
}: {
  hiddenCount: number
  highlight?: boolean
}) {
  const { prefs, setPrefs } = useDemo()
  const showAll = !prefs.hideAiGenerated && !prefs.hideAiModified

  return (
    <section id="feed-preferences" className={`card p-4 ${highlight ? 'guide-target' : ''}`} aria-labelledby="prefs-title">
      <div className="flex items-center gap-2.5 px-1">
        <LogoMark className="size-6" />
        <h2 id="prefs-title" className="text-sm font-bold">
          Your feed, your choice
        </h2>
        <SlidersHorizontal className="ml-auto size-4 text-ink-soft" aria-hidden />
      </div>
      <p className="mt-2 px-1 text-xs text-ink-soft">
        Choose what you want to see. These are personal preferences — not a judgement that one kind of content is better
        than another.
      </p>

      <div className="mt-3 space-y-0.5">
        <label htmlFor="pref-all" className="flex cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-3 hover:bg-mist">
          <span className="text-sm font-medium">Show all content</span>
          <input
            id="pref-all"
            type="radio"
            name="pref-mode"
            checked={showAll}
            onChange={() => setPrefs({ hideAiGenerated: false, hideAiModified: false })}
            className="size-4 accent-brand"
          />
        </label>
        <Toggle
          id="pref-hide-generated"
          checked={prefs.hideAiGenerated}
          onChange={(v) => setPrefs({ ...prefs, hideAiGenerated: v })}
          label="Hide fully AI-generated content"
          description="Images signed as created entirely by an AI model."
        />
        <Toggle
          id="pref-hide-modified"
          checked={prefs.hideAiModified}
          onChange={(v) => setPrefs({ ...prefs, hideAiModified: v })}
          label="Hide substantially AI-modified content"
          description="Real images with signed AI edits that add, remove or replace content."
        />
      </div>

      <p className="mt-3 rounded-lg bg-mist px-3 py-2 text-xs text-ink-soft" aria-live="polite">
        {hiddenCount === 0
          ? 'Showing everything in your feed.'
          : `${hiddenCount} post${hiddenCount === 1 ? '' : 's'} hidden by your preferences.`}{' '}
        Saved on this device.
      </p>
    </section>
  )
}
