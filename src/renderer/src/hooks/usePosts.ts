import { useCallback } from 'react'
import { useEditorStore } from '../store/editorStore'

export function usePosts() {
  const setPosts = useEditorStore((s) => s.setPosts)
  const setIsLoading = useEditorStore((s) => s.setIsLoading)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    try {
      const posts = await window.api.posts.list()
      setPosts(posts)
    } catch (err) {
      console.error('Failed to load posts:', err)
    } finally {
      setIsLoading(false)
    }
  }, [setPosts, setIsLoading])

  return { refresh }
}
