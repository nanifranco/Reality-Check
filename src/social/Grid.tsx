import { useState } from 'react'
import { Grid3x3, Heart, ImagePlus, MessageCircle, Sparkles, Wand2 } from 'lucide-react'
import { useDemo } from '../context/DemoContext'
import { postClass } from '../services/feedService'
import type { Post } from '../types'
import { Avatar } from './Avatar'
import { FeedPost } from './FeedPost'
import { Modal } from './Modal'

function Tile({ post, onOpen }: { post: Post; onOpen: () => void }) {
  const c = postClass(post)
  return (
    <button type="button" onClick={onOpen} className="group relative aspect-square overflow-hidden bg-mist" aria-label={`Open post by ${post.author.handle}`}>
      <img src={post.image} alt="" className="size-full object-cover" loading="lazy" />
      {(c === 'ai-generated' || c === 'ai-modified') && (
        <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-ink/70 text-white" title={c}>
          {c === 'ai-generated' ? <Sparkles className="size-3.5" /> : <Wand2 className="size-3.5" />}
        </span>
      )}
      <span className="absolute inset-0 hidden items-center justify-center gap-5 bg-black/35 text-sm font-semibold text-white group-hover:flex">
        <span className="flex items-center gap-1.5"><Heart className="size-5 fill-white" /> {post.stats.likes}</span>
        <span className="flex items-center gap-1.5"><MessageCircle className="size-5 fill-white" /> {post.stats.comments}</span>
      </span>
    </button>
  )
}

export function PostGrid({ posts, onInspect }: { posts: Post[]; onInspect: (p: Post) => void }) {
  const [open, setOpen] = useState<Post | null>(null)
  const { markEvent } = useDemo()
  return (
    <>
      <div className="grid grid-cols-3 gap-0.5 sm:gap-1">
        {posts.map((p) => (
          <Tile key={p.id} post={p} onOpen={() => setOpen(p)} />
        ))}
      </div>
      <Modal open={open !== null} onClose={() => setOpen(null)} title="Post" width="sm:max-w-lg">
        {open && (
          <FeedPost
            post={open}
            onInspect={(p) => {
              setOpen(null)
              onInspect(p)
            }}
            onReveal={() => markEvent('revealed')}
          />
        )}
      </Modal>
    </>
  )
}

export function ProfileView({ onInspect }: { onInspect: (p: Post) => void }) {
  const { userPosts, setModal } = useDemo()
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center gap-6 px-4 py-6 sm:gap-12 sm:px-8">
        <Avatar author={{ initials: 'Y', tone: 'bg-brand text-white' }} size="lg" />
        <div>
          <p className="text-xl">you</p>
          <div className="mt-3 flex gap-6 text-sm">
            <span><strong>{userPosts.length}</strong> posts</span>
            <span><strong>248</strong> followers</span>
            <span><strong>312</strong> following</span>
          </div>
          <p className="mt-3 text-sm font-semibold">Demo account</p>
          <p className="text-sm text-ink-soft">Posts you share in this demo appear here.</p>
        </div>
      </div>
      <div className="flex justify-center border-t border-line">
        <span className="-mt-px flex items-center gap-1.5 border-t border-ink py-3 text-xs font-semibold tracking-widest uppercase">
          <Grid3x3 className="size-3.5" /> Posts
        </span>
      </div>
      {userPosts.length ? (
        <PostGrid posts={userPosts} onInspect={onInspect} />
      ) : (
        <div className="flex flex-col items-center py-16 text-center">
          <span className="grid size-16 place-items-center rounded-full border-2 border-ink">
            <ImagePlus className="size-7" />
          </span>
          <p className="mt-4 text-2xl font-extrabold">Share photos</p>
          <p className="mt-1 text-sm text-ink-soft">When you share photos, they will appear on your profile.</p>
          <button type="button" onClick={() => setModal('create')} className="mt-4 text-sm font-semibold text-brand">
            Share your first photo
          </button>
        </div>
      )}
    </div>
  )
}
