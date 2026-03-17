import { useState, useEffect } from 'react'

interface FootnoteDialogProps {
  open: boolean
  content: string // current markdown content to scan for existing footnotes
  onInsert: (inlineRef: string, referenceEntry: string) => void
  onClose: () => void
}

function getNextFootnoteNumber(content: string): number {
  const matches = content.match(/\[\^(\d+)\]/g)
  if (!matches) return 1
  const numbers = matches.map((m) => parseInt(m.replace(/\[\^|\]/g, ''), 10))
  return Math.max(...numbers) + 1
}

export default function FootnoteDialog({ open, content, onInsert, onClose }: FootnoteDialogProps) {
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [number, setNumber] = useState(1)

  useEffect(() => {
    if (open) {
      setNumber(getNextFootnoteNumber(content))
      setUrl('')
      setTitle('')
      setDescription('')
    }
  }, [open, content])

  if (!open) return null

  const handleInsert = () => {
    const inlineRef = `[^${number}]`
    const descPart = description ? ` - ${description}` : ''
    const referenceEntry = `${number}. [${title}](${url})${descPart}`
    onInsert(inlineRef, referenceEntry)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-bg-secondary p-6 shadow-2xl">
        <h3 className="mb-4 font-heading text-lg text-text-primary">Insert Footnote</h3>

        <div className="flex flex-col gap-3">
          <div>
            <label className="mb-1 block text-xs text-text-secondary">
              Footnote #{number}
            </label>
          </div>
          <div>
            <label className="mb-1 block text-xs text-text-secondary">URL</label>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-text-secondary">Link Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title of the reference"
              className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-text-secondary">
              Description (optional)
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description..."
              className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-text-secondary transition hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={!url || !title}
            className="rounded-lg bg-neon-cyan/20 px-4 py-2 text-sm text-neon-cyan transition hover:bg-neon-cyan/30 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Insert
          </button>
        </div>
      </div>
    </div>
  )
}
