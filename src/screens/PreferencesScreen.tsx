import { CircleAlert, Info } from 'lucide-react'
import { FEED } from '../data/content'
import { FALSE_CONFIDENCE_NOTICE } from '../services/labels'
import { isVisible } from '../services/feedService'
import { useStore } from '../state/store'

function Toggle({ id, checked, onChange, title, desc }: { id: string; checked: boolean; onChange: (v: boolean) => void; title: string; desc: string }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4 py-4">
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="mt-0.5 block text-xs text-ink-soft">{desc}</span>
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-[26px] w-[46px] rounded-full bg-line transition-colors peer-checked:bg-brand peer-focus-visible:outline-3 peer-focus-visible:outline-sky" />
        <span className="pointer-events-none absolute top-[3px] left-[3px] size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  )
}

export function PreferencesScreen({ highlight }: { highlight: string | null }) {
  const { prefs, setPrefs, userPosts, setSection } = useStore()
  const all = [...userPosts, ...FEED]
  const hidden = all.filter((p) => !isVisible(p, prefs)).length

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold">Content preferences</h2>
      <p className="mt-1 text-xs text-ink-soft">Settings › Your feed › AI content</p>

      <div id="pref-toggles" className={`mt-4 divide-y divide-line rounded-2xl border border-line bg-white px-4 ${highlight === 'pref-toggles' ? 'guide-target' : ''}`}>
        <Toggle
          id="pref-generated"
          checked={prefs.hideAiGenerated}
          onChange={(v) => setPrefs({ ...prefs, hideAiGenerated: v })}
          title="Hide fully AI-generated content"
          desc="Images and videos created entirely by AI."
        />
        <Toggle
          id="pref-modified"
          checked={prefs.hideAiModified}
          onChange={(v) => setPrefs({ ...prefs, hideAiModified: v })}
          title="Hide partially AI-modified or enhanced content"
          desc="Real photos with AI edits, including minor AI enhancements."
        />
      </div>

      <div className="mt-4 rounded-2xl bg-paper p-4">
        <p className="text-sm font-medium" aria-live="polite">
          {all.length - hidden} of {all.length} posts will appear in your feed
        </p>
        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {all.map((p) => (
            <img
              key={p.id}
              src={p.image}
              alt=""
              className={`aspect-square w-full rounded-md object-cover transition ${isVisible(p, prefs) ? '' : 'opacity-20 grayscale'}`}
            />
          ))}
        </div>
        <button type="button" onClick={() => setSection('feed')} className="mt-3 text-xs font-medium text-brand">
          See your feed →
        </button>
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs text-ink">
        <Info className="mt-0.5 size-3.5 shrink-0 text-sky" />
        These filters reflect your personal preferences. They are not judgements about whether AI-generated content is good
        or bad.
      </p>
      <p className="mt-2 flex items-start gap-2 text-xs text-ink-soft">
        <CircleAlert className="mt-0.5 size-3.5 shrink-0" /> {FALSE_CONFIDENCE_NOTICE}
      </p>
    </div>
  )
}
