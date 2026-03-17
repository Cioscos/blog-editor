import { useEditorStore } from '../store/editorStore'
import TagInput from './TagInput'

interface FrontmatterFormProps {
  allTags: string[]
}

export default function FrontmatterForm({ allTags }: FrontmatterFormProps) {
  const slug = useEditorStore((s) => s.slug)
  const setSlug = useEditorStore((s) => s.setSlug)
  const date = useEditorStore((s) => s.date)
  const setDate = useEditorStore((s) => s.setDate)
  const tags = useEditorStore((s) => s.tags)
  const setTags = useEditorStore((s) => s.setTags)
  const isDraft = useEditorStore((s) => s.isDraft)
  const setIsDraft = useEditorStore((s) => s.setIsDraft)

  const itFm = useEditorStore((s) => s.itFrontmatter)
  const setItFm = useEditorStore((s) => s.setItFrontmatter)
  const enFm = useEditorStore((s) => s.enFrontmatter)
  const setEnFm = useEditorStore((s) => s.setEnFrontmatter)

  const itReadTime = itFm.readTime
  const enReadTime = enFm.readTime

  return (
    <div className="rounded-lg border border-white/10 bg-bg-secondary p-4">
      <div className="grid grid-cols-[1fr_1fr_auto] gap-4">
        {/* Row 1: slug, date, draft */}
        <div>
          <label className="mb-1 block text-xs text-text-secondary">Slug</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-1.5 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-1.5 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
          />
        </div>
        <div className="flex flex-col items-center justify-end">
          <label className="mb-1 block text-xs text-text-secondary">Draft</label>
          <button
            onClick={() => setIsDraft(!isDraft)}
            className={`h-8 w-12 rounded-full transition ${
              isDraft ? 'bg-neon-magenta/30' : 'bg-white/10'
            }`}
          >
            <div
              className={`h-6 w-6 rounded-full bg-text-primary transition-transform ${
                isDraft ? 'translate-x-5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Row 2: tags + read times */}
      <div className="mt-3 grid grid-cols-[1fr_auto_auto] items-end gap-4">
        <div>
          <label className="mb-1 block text-xs text-text-secondary">Tags</label>
          <TagInput tags={tags} allTags={allTags} onChange={setTags} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">IT min</label>
          <span className="text-sm text-neon-cyan">{itReadTime}</span>
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">EN min</label>
          <span className="text-sm text-neon-cyan">{enReadTime}</span>
        </div>
      </div>

      {/* Row 3: IT title + EN title */}
      <div className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-xs text-text-secondary">IT Title</label>
          <input
            value={itFm.title}
            onChange={(e) => setItFm({ ...itFm, title: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-1.5 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">EN Title</label>
          <input
            value={enFm.title}
            onChange={(e) => setEnFm({ ...enFm, title: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-1.5 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
          />
        </div>
      </div>

      {/* Row 4: IT excerpt + EN excerpt */}
      <div className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-xs text-text-secondary">IT Excerpt</label>
          <textarea
            value={itFm.excerpt}
            onChange={(e) => setItFm({ ...itFm, excerpt: e.target.value })}
            rows={2}
            className="w-full resize-none rounded-lg border border-white/10 bg-bg-primary px-3 py-1.5 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">EN Excerpt</label>
          <textarea
            value={enFm.excerpt}
            onChange={(e) => setEnFm({ ...enFm, excerpt: e.target.value })}
            rows={2}
            className="w-full resize-none rounded-lg border border-white/10 bg-bg-primary px-3 py-1.5 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
          />
        </div>
      </div>
    </div>
  )
}
