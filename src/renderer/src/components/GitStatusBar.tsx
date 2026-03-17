import { useEffect } from 'react'
import { useGitStatus } from '../hooks/useGitStatus'
import { useEditorStore } from '../store/editorStore'

export default function GitStatusBar() {
  const { files, refresh } = useGitStatus()
  const gitMessage = useEditorStore((s) => s.gitMessage)

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 10_000)
    return () => clearInterval(interval)
  }, [refresh])

  const modifiedCount = files.length

  return (
    <div className="flex h-7 items-center justify-between border-t border-white/10 bg-bg-secondary px-4 text-xs text-text-secondary">
      <span>
        {modifiedCount > 0 ? (
          <>
            <span className="text-neon-cyan">{modifiedCount}</span> file
            {modifiedCount !== 1 ? 's' : ''} changed
          </>
        ) : (
          'Working tree clean'
        )}
      </span>
      {gitMessage && <span className="truncate pl-4">{gitMessage}</span>}
    </div>
  )
}
