import { useMemo } from 'react'
import { ChevronLeft, EyeOff, Info } from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { ProvenanceLabel } from '../components/ProvenanceLabel'
import { useDemo } from '../context/DemoContext'
import { DEMO_POSTS } from '../data/posts'
import { isVisible, postClass } from '../services/feedService'
import { Modal } from './Modal'

export function Switch({
  checked,
  onChange,
  id,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  id: string
  label: string
}) {
  return (
    <span className="relative inline-flex shrink-0">
      <input
        id={id}
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span className="h-[26px] w-[46px] rounded-full bg-line transition-colors peer-checked:bg-brand peer-focus-visible:outline-3 peer-focus-visible:outline-sky" />
      <span className="pointer-events-none absolute top-[3px] left-[3px] size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
    </span>
  )
}

/** The toggles themselves — used in the settings sheet and the desktop sidebar. */
export function PreferenceToggles({ compact = false }: { compact?: boolean }) {
  const { prefs, setPrefs } = useDemo()
  const showAll = !prefs.hideAiGenerated && !prefs.hideAiModified
  const rows = [
    {
      id: `${compact ? 'c-' : ''}pref-hide-generated`,
      checked: prefs.hideAiGenerated,
      set: (v: boolean) => setPrefs({ ...prefs, hideAiGenerated: v }),
      title: 'Hide fully AI-generated content',
      desc: 'Images signed as created entirely by an AI model.',
    },
    {
      id: `${compact ? 'c-' : ''}pref-hide-modified`,
      checked: prefs.hideAiModified,
      set: (v: boolean) => setPrefs({ ...prefs, hideAiModified: v }),
      title: 'Hide substantially AI-modified content',
      desc: 'Real photos with signed AI edits that add, remove or replace things.',
    },
  ]
  return (
    <div className={compact ? 'space-y-1' : 'divide-y divide-line'}>
      <label className={`flex cursor-pointer items-center justify-between gap-4 ${compact ? 'py-2' : 'px-5 py-4'}`}>
        <span className="text-sm font-medium">Show all content</span>
        <input
          type="radio"
          name={`${compact ? 'c-' : ''}pref-mode`}
          checked={showAll}
          onChange={() => setPrefs({ hideAiGenerated: false, hideAiModified: false })}
          className="size-5 accent-brand"
        />
      </label>
      {rows.map((r) => (
        <label key={r.id} htmlFor={r.id} className={`flex cursor-pointer items-center justify-between gap-4 ${compact ? 'py-2' : 'px-5 py-4'}`}>
          <span>
            <span className="block text-sm font-medium">{r.title}</span>
            {!compact && <span className="mt-0.5 block text-xs text-ink-soft">{r.desc}</span>}
          </span>
          <Switch id={r.id} label={r.title} checked={r.checked} onChange={r.set} />
        </label>
      ))}
    </div>
  )
}

export function ContentPreferences() {
  const { modal, setModal, prefs, userPosts } = useDemo()
  const all = useMemo(() => [...userPosts, ...DEMO_POSTS], [userPosts])
  const hidden = all.filter((p) => !isVisible(p, prefs)).length

  return (
    <Modal
      id="settings-sheet"
      open={modal === 'settings'}
      onClose={() => setModal('none')}
      leading={
        <button type="button" onClick={() => setModal('none')} className="grid size-9 place-items-center rounded-full hover:bg-mist" aria-label="Back">
          <ChevronLeft className="size-5" />
        </button>
      }
      title="Content preferences"
      action={
        <button type="button" onClick={() => setModal('none')} className="px-3 text-sm font-semibold text-brand">
          Done
        </button>
      }
    >
      <div className="flex items-start gap-3 bg-mist px-5 py-4">
        <LogoMark className="size-8 shrink-0" />
        <div>
          <p className="text-sm font-semibold">Your feed, your choice</p>
          <p className="mt-0.5 text-xs text-ink-soft">
            Powered by Reality Check. These are personal preferences — not a judgement that one kind of content is better
            than another. Labels stay visible on everything you see.
          </p>
        </div>
      </div>

      <PreferenceToggles />

      {/* Live preview of the effect on the feed */}
      <div className="border-t border-line px-5 py-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">Preview of your feed</p>
          <p className="text-xs text-ink-soft" aria-live="polite">
            {all.length - hidden} shown · {hidden} hidden
          </p>
        </div>
        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {all.map((p) => {
            const vis = isVisible(p, prefs)
            return (
              <div key={p.id} className="relative aspect-square overflow-hidden rounded-lg bg-mist" title={postClass(p)}>
                <img src={p.image} alt="" className={`size-full object-cover transition ${vis ? '' : 'scale-95 opacity-25 grayscale'}`} />
                {!vis && <EyeOff className="absolute inset-0 m-auto size-5 text-ink" aria-hidden />}
              </div>
            )
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <ProvenanceLabel value="no-indicators" size="sm" />
          <ProvenanceLabel value="ai-modified" size="sm" />
          <ProvenanceLabel value="ai-generated" size="sm" />
          <ProvenanceLabel value="unverified" size="sm" />
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs text-ink-soft">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden /> Unverified and unlabeled posts are never hidden by these
          settings. Saved on this device.
        </p>
      </div>
    </Modal>
  )
}
