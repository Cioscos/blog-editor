import { useState, useCallback } from 'react'

export function useTags() {
  const [allTags, setAllTags] = useState<string[]>([])

  const refresh = useCallback(async () => {
    try {
      const tags = await window.api.posts.allTags()
      setAllTags(tags)
    } catch (err) {
      console.error('Failed to load tags:', err)
    }
  }, [])

  return { allTags, refresh }
}
