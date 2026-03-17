import { useEditorStore } from '../store/editorStore'
import { usePost } from '../hooks/usePost'
import PostListItem from './PostListItem'

interface SidebarProps {
  onPull: () => void
}

export default function Sidebar({ onPull }: SidebarProps) {
  const posts = useEditorStore((s) => s.posts)
  const currentSlug = useEditorStore((s) => s.currentSlug)
  const setCurrentView = useEditorStore((s) => s.setCurrentView)
  const currentView = useEditorStore((s) => s.currentView)
  const { loadPost, newPost } = usePost()

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-white/10 bg-bg-secondary">
      <div className="flex gap-2 border-b border-white/10 p-3">
        <button
          onClick={newPost}
          className="flex-1 rounded-lg bg-neon-cyan/15 px-3 py-2 text-sm font-medium text-neon-cyan transition hover:bg-neon-cyan/25"
        >
          + New Post
        </button>
        <button
          onClick={onPull}
          className="rounded-lg border border-white/10 px-3 py-2 text-sm text-text-secondary transition hover:bg-white/5"
        >
          Pull
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="flex flex-col gap-1">
          {posts.map((post) => (
            <PostListItem
              key={post.slug}
              post={post}
              isActive={currentSlug === post.slug && currentView === 'editor'}
              onClick={() => {
                setCurrentView('editor')
                loadPost(post.slug)
              }}
            />
          ))}
          {posts.length === 0 && (
            <p className="px-3 py-4 text-center text-xs text-text-secondary">No posts found</p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 p-3">
        <button
          onClick={() => setCurrentView('settings')}
          className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
            currentView === 'settings'
              ? 'bg-white/10 text-text-primary'
              : 'text-text-secondary hover:bg-white/5'
          }`}
        >
          Settings
        </button>
      </div>
    </aside>
  )
}
