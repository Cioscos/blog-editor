import { useState, useCallback } from 'react'
import type { GitFileStatus } from '../../../shared/types'

export function useGitStatus() {
  const [files, setFiles] = useState<GitFileStatus[]>([])

  const refresh = useCallback(async () => {
    try {
      const status = await window.api.git.status()
      setFiles(status)
    } catch (err) {
      console.error('Failed to get git status:', err)
    }
  }, [])

  return { files, refresh }
}
