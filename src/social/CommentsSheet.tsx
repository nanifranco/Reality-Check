import { useState } from 'react'
import { Heart } from 'lucide-react'
import type { Post } from '../types'
import { Avatar } from './Avatar'
import { Modal } from './Modal'

const BY_POST: Record<string, [string, string][]> = {
  'p-crowd': [
    ['jun.h', 'I was literally there. It was like 5 people 😂'],
    ['sora.k', 'Held the photo… yeah those people were added. Wow.'],
    ['han.supporter88', 'Who cares, the energy was real!!'],
    ['dev.min', 'This is exactly why the label matters before an election'],
  ],
  'p-deepfake': [
    ['voter.kim', 'This is going to change everything!!'],
    ['minji.fact', 'It literally says AI-generated. The voice is cloned.'],
    ['ryu.team.official', 'Candidate Ryu never said this. We have filed a report.'],
    ['jae.s', 'Glad I saw the warning before sharing it to the family chat'],
  ],
  'p-memecat': [
    ['sora.k', 'my grandma needs to see this'],
    ['alex.r', 'the label to cat pipeline 😭'],
  ],
  'p-memerally': [
    ['jun.h', 'HOLD THE PHOTO 💀💀'],
    ['p.kim', 'memes doing more for media literacy than any campaign'],
  ],
  'p-palace': [
    ['travel.ana', 'Is this real?? I walked past City Hall this morning'],
    ['hyun.photo', 'Hold the image — the courtyard is completely dry in the original'],
    ['mk_lee', 'Fake flood photos 3 days before the vote. Classic.'],
  ],
  'p-psa': [
    ['teacher.lee', 'Sharing this with my students 👏'],
    ['jae.s', 'Finally some useful info'],
  ],
  'p-aerial': [
    ['march.daebong', 'That photo is from last year, not yesterday'],
    ['geo.nerd', 'Metadata was stripped — that’s why it says unverified'],
  ],
  'p-rainbow': [
    ['clouds.and.co', 'Gorgeous edit honestly'],
    ['nature_fan', 'Love that they were upfront about using AI 🌲'],
  ],
  'p-ailake': [
    ['artsy.yuna', 'The colours 😍'],
    ['p.kim', 'Clearly labelled AI art, no problem with that'],
  ],
}
const DEFAULT: [string, string][] = [
  ['minji.c', 'So nice!'],
  ['alex.r', '🔥🔥'],
]

export function CommentsSheet({ post, open, onClose }: { post: Post; open: boolean; onClose: () => void }) {
  const [mine, setMine] = useState<string[]>([])
  const [text, setText] = useState('')
  const list = BY_POST[post.id] ?? DEFAULT

  return (
    <Modal open={open} onClose={onClose} title="Comments">
      <ul className="space-y-4 p-4">
        <li className="flex gap-3 border-b border-line pb-4">
          <Avatar author={post.author} size="xs" />
          <p className="text-sm">
            <span className="mr-1.5 font-semibold">{post.author.handle}</span>
            {post.caption}
          </p>
        </li>
        {list.map(([u, c]) => (
          <li key={u} className="flex gap-3">
            <Avatar author={{ initials: u.slice(0, 2).toUpperCase(), tone: 'bg-mist text-ink' }} size="xs" />
            <p className="flex-1 text-sm">
              <span className="mr-1.5 font-semibold">{u}</span>
              {c}
            </p>
            <Heart className="size-3.5 text-ink-soft" aria-hidden />
          </li>
        ))}
        {mine.map((c, i) => (
          <li key={i} className="flex animate-slide-up gap-3">
            <Avatar author={{ initials: 'Y', tone: 'bg-brand text-white' }} size="xs" />
            <p className="text-sm">
              <span className="mr-1.5 font-semibold">you</span>
              {c}
            </p>
          </li>
        ))}
      </ul>
      <form
        className="sticky bottom-0 flex items-center gap-2 border-t border-line bg-white p-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          setMine((m) => [...m, text.trim()])
          setText('')
        }}
      >
        <Avatar author={{ initials: 'Y', tone: 'bg-brand text-white' }} size="xs" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment…"
          aria-label="Add a comment"
          className="flex-1 bg-transparent py-2 text-sm outline-none"
        />
        <button type="submit" disabled={!text.trim()} className="text-sm font-semibold text-brand disabled:opacity-40">
          Post
        </button>
      </form>
    </Modal>
  )
}
