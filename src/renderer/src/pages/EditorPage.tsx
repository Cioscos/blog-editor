import { useRef, useState, useCallback, useEffect } from 'react'
import { useEditorStore } from '../store/editorStore'
import { usePosts } from '../hooks/usePosts'
import FrontmatterForm from '../components/FrontmatterForm'
import MarkdownEditor, { type MarkdownEditorHandle } from '../components/MarkdownEditor'
import EditorToolbar from '../components/EditorToolbar'
import FootnoteDialog from '../components/FootnoteDialog'
import ConfirmDialog from '../components/ConfirmDialog'

interface EditorPageProps {
  allTags: string[]
}

export default function EditorPage({ allTags }: EditorPageProps) {
  const itEditorRef = useRef<MarkdownEditorHandle>(null)
  const enEditorRef = useRef<MarkdownEditorHandle>(null)
  const [activeEditor, setActiveEditor] = useState<'it' | 'en'>('it')
  const [footnoteOpen, setFootnoteOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const slug = useEditorStore((s) => s.slug)
  const currentSlug = useEditorStore((s) => s.currentSlug)
  const date = useEditorStore((s) => s.date)
  const tags = useEditorStore((s) => s.tags)
  const isDraft = useEditorStore((s) => s.isDraft)
  const itFm = useEditorStore((s) => s.itFrontmatter)
  const enFm = useEditorStore((s) => s.enFrontmatter)
  const itContent = useEditorStore((s) => s.itContent)
  const enContent = useEditorStore((s) => s.enContent)
  const setItContent = useEditorStore((s) => s.setItContent)
  const setEnContent = useEditorStore((s) => s.setEnContent)
  const setItFm = useEditorStore((s) => s.setItFrontmatter)
  const setEnFm = useEditorStore((s) => s.setEnFrontmatter)
  const setIsDirty = useEditorStore((s) => s.setIsDirty)
  const setGitMessage = useEditorStore((s) => s.setGitMessage)
  const isLoading = useEditorStore((s) => s.isLoading)
  const setIsLoading = useEditorStore((s) => s.setIsLoading)

  const { refresh } = usePosts()

  const activeEditorRef = activeEditor === 'it' ? itEditorRef : enEditorRef

  // Auto-generate slug from IT title
  useEffect(() => {
    if (!currentSlug && itFm.title) {
      window.api.posts.generateSlug(itFm.title).then((s) => {
        useEditorStore.getState().setSlug(s)
      })
    }
  }, [itFm.title, currentSlug])

  // Auto-calculate read time (debounced)
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (itContent) {
        const rt = await window.api.posts.calculateReadTime(itContent)
        setItFm({ ...useEditorStore.getState().itFrontmatter, readTime: rt })
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [itContent])

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (enContent) {
        const rt = await window.api.posts.calculateReadTime(enContent)
        setEnFm({ ...useEditorStore.getState().enFrontmatter, readTime: rt })
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [enContent])

  const buildFrontmatter = useCallback(
    (lang: 'it' | 'en') => {
      const fm = lang === 'it' ? itFm : enFm
      return {
        ...fm,
        date,
        tags,
        draft: isDraft || undefined
      }
    },
    [itFm, enFm, date, tags, isDraft]
  )

  const handleSave = useCallback(async () => {
    if (!slug) return
    setIsLoading(true)
    try {
      if (itContent || itFm.title) {
        await window.api.posts.write(slug, 'it', buildFrontmatter('it'), itContent)
      }
      if (enContent || enFm.title) {
        await window.api.posts.write(slug, 'en', buildFrontmatter('en'), enContent)
      }
      setIsDirty(false)
      setGitMessage('Draft saved')
      await refresh()
    } catch (err) {
      setGitMessage(`Save failed: ${err}`)
    } finally {
      setIsLoading(false)
    }
  }, [slug, itContent, enContent, itFm, enFm, buildFrontmatter, refresh, setIsDirty, setGitMessage, setIsLoading])

  const handlePublish = useCallback(async () => {
    if (!slug) return
    setIsLoading(true)
    try {
      // Write without draft flag
      const itFmPublish = { ...buildFrontmatter('it'), draft: undefined }
      const enFmPublish = { ...buildFrontmatter('en'), draft: undefined }
      delete itFmPublish.draft
      delete enFmPublish.draft

      if (itContent || itFm.title) {
        await window.api.posts.write(slug, 'it', itFmPublish, itContent)
      }
      if (enContent || enFm.title) {
        await window.api.posts.write(slug, 'en', enFmPublish, enContent)
      }

      const result = await window.api.git.commitAndPush(`feat: publish ${slug}`)
      setGitMessage(result.message)
      setIsDirty(false)
      useEditorStore.getState().setIsDraft(false)
      await refresh()
    } catch (err) {
      setGitMessage(`Publish failed: ${err}`)
    } finally {
      setIsLoading(false)
    }
  }, [slug, itContent, enContent, itFm, enFm, buildFrontmatter, refresh, setIsDirty, setGitMessage, setIsLoading])

  const handleDelete = useCallback(async () => {
    if (!slug) return
    setDeleteConfirm(false)
    setIsLoading(true)
    try {
      await window.api.posts.delete(slug)
      const result = await window.api.git.commitAndPush(`chore: delete ${slug}`)
      setGitMessage(result.message)
      useEditorStore.getState().setCurrentSlug(null)
      useEditorStore.getState().setSlug('')
      setIsDirty(false)
      await refresh()
    } catch (err) {
      setGitMessage(`Delete failed: ${err}`)
    } finally {
      setIsLoading(false)
    }
  }, [slug, refresh, setIsDirty, setGitMessage, setIsLoading])

  // Footnote insertion
  const handleFootnoteInsert = useCallback(
    (inlineRef: string, referenceEntry: string) => {
      const editorRef = activeEditorRef.current
      if (!editorRef) return

      // Insert inline ref at cursor
      editorRef.insertAtCursor(inlineRef)

      // Append to References section
      const setter = activeEditor === 'it' ? setItContent : setEnContent
      const content = activeEditor === 'it' ? itContent : enContent

      if (content.includes('## References')) {
        setter(content.replace(/(## References\n)([\s\S]*)$/, `$1$2\n${referenceEntry}`))
      } else {
        setter(content + `\n\n## References\n\n${referenceEntry}`)
      }
    },
    [activeEditor, activeEditorRef, itContent, enContent, setItContent, setEnContent]
  )

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-4">
      <FrontmatterForm allTags={allTags} />

      <EditorToolbar
        activeEditorRef={activeEditorRef}
        onFootnoteClick={() => setFootnoteOpen(true)}
      />

      <div className="flex min-h-[300px] flex-1 gap-3">
        <div className="min-w-0 flex-1" onFocus={() => setActiveEditor('it')}>
          <MarkdownEditor
            ref={itEditorRef}
            value={itContent}
            onChange={setItContent}
            label="Italian"
          />
        </div>
        <div className="min-w-0 flex-1" onFocus={() => setActiveEditor('en')}>
          <MarkdownEditor
            ref={enEditorRef}
            value={enContent}
            onChange={setEnContent}
            label="English"
          />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={isLoading || !slug}
          className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-text-primary transition hover:bg-white/20 disabled:opacity-40"
        >
          Save Draft
        </button>
        <button
          onClick={handlePublish}
          disabled={isLoading || !slug}
          className="rounded-lg bg-neon-cyan/20 px-4 py-2 text-sm font-medium text-neon-cyan transition hover:bg-neon-cyan/30 disabled:opacity-40"
        >
          Publish
        </button>
        {currentSlug && (
          <button
            onClick={() => setDeleteConfirm(true)}
            disabled={isLoading}
            className="rounded-lg bg-neon-magenta/10 px-4 py-2 text-sm font-medium text-neon-magenta transition hover:bg-neon-magenta/20 disabled:opacity-40"
          >
            Delete
          </button>
        )}
        {isLoading && <span className="text-xs text-text-secondary">Working...</span>}
      </div>

      <FootnoteDialog
        open={footnoteOpen}
        content={activeEditor === 'it' ? itContent : enContent}
        onInsert={handleFootnoteInsert}
        onClose={() => setFootnoteOpen(false)}
      />

      <ConfirmDialog
        open={deleteConfirm}
        title="Delete Post"
        message={`Delete "${slug}" and all its translations? This will commit and push the deletion.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm(false)}
      />
    </div>
  )
}
