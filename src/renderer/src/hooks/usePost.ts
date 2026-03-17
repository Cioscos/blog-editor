import { useCallback } from 'react'
import { useEditorStore } from '../store/editorStore'
import type { PostFile, PostFrontmatter } from '../../../shared/types'

const emptyFrontmatter: PostFrontmatter = {
  title: '',
  date: new Date().toISOString().slice(0, 10),
  excerpt: '',
  tags: [],
  readTime: 1
}

export function usePost() {
  const store = useEditorStore()

  const loadPost = useCallback(
    async (slug: string) => {
      store.setIsLoading(true)
      try {
        let itFile: PostFile | null = null
        let enFile: PostFile | null = null
        try {
          itFile = await window.api.posts.read(slug, 'it')
        } catch {
          /* may not exist */
        }
        try {
          enFile = await window.api.posts.read(slug, 'en')
        } catch {
          /* may not exist */
        }

        store.setCurrentSlug(slug)
        store.setSlug(slug)

        if (itFile) {
          store.setItFrontmatter(itFile.frontmatter)
          store.setItContent(itFile.content)
        } else {
          store.setItFrontmatter({ ...emptyFrontmatter })
          store.setItContent('')
        }

        if (enFile) {
          store.setEnFrontmatter(enFile.frontmatter)
          store.setEnContent(enFile.content)
        } else {
          store.setEnFrontmatter({ ...emptyFrontmatter })
          store.setEnContent('')
        }

        // Shared fields from IT or EN
        const ref = itFile?.frontmatter ?? enFile?.frontmatter ?? emptyFrontmatter
        store.setDate(ref.date)
        store.setTags(ref.tags)
        store.setIsDraft(ref.draft ?? false)
        store.setIsDirty(false)
      } finally {
        store.setIsLoading(false)
      }
    },
    [store]
  )

  const newPost = useCallback(() => {
    store.setCurrentSlug(null)
    store.setSlug('')
    store.setDate(new Date().toISOString().slice(0, 10))
    store.setTags([])
    store.setIsDraft(true)
    store.setItFrontmatter({ ...emptyFrontmatter })
    store.setEnFrontmatter({ ...emptyFrontmatter })
    store.setItContent('')
    store.setEnContent('')
    store.setIsDirty(false)
  }, [store])

  return { loadPost, newPost }
}
