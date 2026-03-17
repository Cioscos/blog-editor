export interface PostFrontmatter {
  title: string
  date: string // "YYYY-MM-DD"
  excerpt: string
  tags: string[]
  readTime: number
  draft?: boolean
}

export interface PostFile {
  slug: string
  lang: 'it' | 'en'
  frontmatter: PostFrontmatter
  content: string // body markdown without frontmatter
}

export interface PostPair {
  slug: string
  it: PostFile | null
  en: PostFile | null
  isDraft: boolean
  lastModified: string
}

export interface AppConfig {
  repoPath: string
  gitAuthorName: string
  gitAuthorEmail: string
}

export interface GitFileStatus {
  filepath: string
  status: string
}

export type IpcResult<T = void> = { success: true; data: T } | { success: false; error: string }
