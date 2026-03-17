import { useRef, useImperativeHandle, forwardRef } from 'react'
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { vscodeDark } from '@uiw/codemirror-theme-vscode'

export interface MarkdownEditorHandle {
  insertAtCursor: (text: string) => void
  getCursorPos: () => number
}

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  label: string
}

const MarkdownEditor = forwardRef<MarkdownEditorHandle, MarkdownEditorProps>(
  ({ value, onChange, label }, ref) => {
    const editorRef = useRef<ReactCodeMirrorRef>(null)

    useImperativeHandle(ref, () => ({
      insertAtCursor(text: string) {
        const view = editorRef.current?.view
        if (!view) return
        const pos = view.state.selection.main.head
        view.dispatch({
          changes: { from: pos, insert: text }
        })
      },
      getCursorPos() {
        const view = editorRef.current?.view
        if (!view) return 0
        return view.state.selection.main.head
      }
    }))

    return (
      <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-white/10">
        <div className="border-b border-white/10 bg-bg-secondary px-3 py-1.5">
          <span className="text-xs font-medium uppercase tracking-wider text-text-secondary">
            {label}
          </span>
        </div>
        <div className="flex-1 overflow-hidden">
          <CodeMirror
            ref={editorRef}
            value={value}
            onChange={onChange}
            theme={vscodeDark}
            extensions={[markdown({ base: markdownLanguage, codeLanguages: languages })]}
            basicSetup={{
              lineNumbers: true,
              foldGutter: true,
              highlightActiveLine: true
            }}
            height="100%"
            style={{ height: '100%' }}
          />
        </div>
      </div>
    )
  }
)

MarkdownEditor.displayName = 'MarkdownEditor'

export default MarkdownEditor
