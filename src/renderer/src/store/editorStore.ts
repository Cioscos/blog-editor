import { create } from 'zustand'
import type { PostPair, PostFrontmatter } from '../../../shared/types'

interface EditorState {
  // Post list
  posts: PostPair[]
  setPosts: (posts: PostPair[]) => void

  // Current editing
  currentSlug: string | null
  setCurrentSlug: (slug: string | null) => void

  // Frontmatter per language
  itFrontmatter: PostFrontmatter
  enFrontmatter: PostFrontmatter
  setItFrontmatter: (fm: PostFrontmatter) => void
  setEnFrontmatter: (fm: PostFrontmatter) => void

  // Content per language
  itContent: string
  enContent: string
  setItContent: (content: string) => void
  setEnContent: (content: string) => void

  // Draft toggle
  isDraft: boolean
  setIsDraft: (draft: boolean) => void

  // Shared fields
  slug: string
  setSlug: (slug: string) => void
  date: string
  setDate: (date: string) => void
  tags: string[]
  setTags: (tags: string[]) => void

  // Dirty tracking
  isDirty: boolean
  setIsDirty: (dirty: boolean) => void

  // View
  currentView: 'editor' | 'settings'
  setCurrentView: (view: 'editor' | 'settings') => void

  // Loading
  isLoading: boolean
  setIsLoading: (loading: boolean) => void

  // Git status message
  gitMessage: string
  setGitMessage: (msg: string) => void
}

const emptyFrontmatter: PostFrontmatter = {
  title: '',
  date: new Date().toISOString().slice(0, 10),
  excerpt: '',
  tags: [],
  readTime: 1
}

export const useEditorStore = create<EditorState>((set) => ({
  posts: [],
  setPosts: (posts) => set({ posts }),

  currentSlug: null,
  setCurrentSlug: (slug) => set({ currentSlug: slug }),

  itFrontmatter: { ...emptyFrontmatter },
  enFrontmatter: { ...emptyFrontmatter },
  setItFrontmatter: (fm) => set({ itFrontmatter: fm, isDirty: true }),
  setEnFrontmatter: (fm) => set({ enFrontmatter: fm, isDirty: true }),

  itContent: '',
  enContent: '',
  setItContent: (content) => set({ itContent: content, isDirty: true }),
  setEnContent: (content) => set({ enContent: content, isDirty: true }),

  isDraft: true,
  setIsDraft: (draft) => set({ isDraft: draft, isDirty: true }),

  slug: '',
  setSlug: (slug) => set({ slug, isDirty: true }),
  date: new Date().toISOString().slice(0, 10),
  setDate: (date) => set({ date, isDirty: true }),
  tags: [],
  setTags: (tags) => set({ tags, isDirty: true }),

  isDirty: false,
  setIsDirty: (dirty) => set({ isDirty: dirty }),

  currentView: 'editor',
  setCurrentView: (view) => set({ currentView: view }),

  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  gitMessage: '',
  setGitMessage: (msg) => set({ gitMessage: msg })
}))
