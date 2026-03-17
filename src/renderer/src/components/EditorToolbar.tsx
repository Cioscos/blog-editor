import type { MarkdownEditorHandle } from './MarkdownEditor'
import type { RefObject } from 'react'

interface EditorToolbarProps {
  activeEditorRef: RefObject<MarkdownEditorHandle | null>
  onFootnoteClick: () => void
}

interface ToolbarButton {
  label: string
  title: string
  action: (editor: MarkdownEditorHandle) => void
}

const buttons: ToolbarButton[] = [
  {
    label: 'B',
    title: 'Bold',
    action: (editor) => editor.insertAtCursor('**bold**')
  },
  {
    label: 'I',
    title: 'Italic',
    action: (editor) => editor.insertAtCursor('*italic*')
  },
  {
    label: 'H',
    title: 'Heading',
    action: (editor) => editor.insertAtCursor('\n## ')
  },
  {
    label: 'Link',
    title: 'Link',
    action: (editor) => editor.insertAtCursor('[text](url)')
  },
  {
    label: 'Img',
    title: 'Image',
    action: (editor) => editor.insertAtCursor('![alt](url)')
  },
  {
    label: 'Code',
    title: 'Code block',
    action: (editor) => editor.insertAtCursor('\n```\n\n```\n')
  }
]

export default function EditorToolbar({ activeEditorRef, onFootnoteClick }: EditorToolbarProps) {
  return (
    <div className="flex gap-1 rounded-lg border border-white/10 bg-bg-secondary px-2 py-1.5">
      {buttons.map((btn) => (
        <button
          key={btn.title}
          title={btn.title}
          onClick={() => {
            if (activeEditorRef.current) btn.action(activeEditorRef.current)
          }}
          className="rounded px-2 py-1 text-xs font-medium text-text-secondary transition hover:bg-white/10 hover:text-text-primary"
        >
          {btn.label}
        </button>
      ))}
      <div className="mx-1 w-px bg-white/10" />
      <button
        title="Insert footnote"
        onClick={onFootnoteClick}
        className="rounded px-2 py-1 text-xs font-medium text-neon-cyan transition hover:bg-neon-cyan/10"
      >
        Footnote
      </button>
    </div>
  )
}
