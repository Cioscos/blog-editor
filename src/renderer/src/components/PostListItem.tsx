import type { PostPair } from '../../../shared/types'

interface PostListItemProps {
  post: PostPair
  isActive: boolean
  onClick: () => void
}

export default function PostListItem({ post, isActive, onClick }: PostListItemProps) {
  const title = post.it?.frontmatter.title ?? post.en?.frontmatter.title ?? post.slug
  const date = post.it?.frontmatter.date ?? post.en?.frontmatter.date ?? ''

  return (
    <button
      onClick={onClick}
      className={`w-full rounded-lg px-3 py-2 text-left transition ${
        isActive
          ? 'bg-neon-cyan/10 border border-neon-cyan/30'
          : 'hover:bg-white/5 border border-transparent'
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="truncate text-sm font-medium text-text-primary">{title}</span>
        {post.isDraft && (
          <span className="shrink-0 rounded bg-neon-magenta/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-neon-magenta">
            Draft
          </span>
        )}
      </div>
      {date && <p className="mt-0.5 text-xs text-text-secondary">{date}</p>}
    </button>
  )
}
