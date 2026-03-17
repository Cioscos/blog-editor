import { ipcMain } from 'electron'
import {
  listPosts,
  readPost,
  writePost,
  deletePost,
  calculateReadTime,
  generateSlug,
  getAllTags
} from '../services/postService'
import type { PostFrontmatter } from '../../shared/types'

export function registerFileHandlers(): void {
  ipcMain.handle('posts:list', () => {
    return listPosts()
  })

  ipcMain.handle('posts:read', (_e, { slug, lang }: { slug: string; lang: 'it' | 'en' }) => {
    return readPost(slug, lang)
  })

  ipcMain.handle(
    'posts:write',
    (
      _e,
      {
        slug,
        lang,
        frontmatter,
        content
      }: { slug: string; lang: 'it' | 'en'; frontmatter: PostFrontmatter; content: string }
    ) => {
      writePost(slug, lang, frontmatter, content)
    }
  )

  ipcMain.handle('posts:delete', (_e, { slug }: { slug: string }) => {
    deletePost(slug)
  })

  ipcMain.handle('posts:calculate-read-time', (_e, { content }: { content: string }) => {
    return calculateReadTime(content)
  })

  ipcMain.handle('posts:generate-slug', (_e, { title }: { title: string }) => {
    return generateSlug(title)
  })

  ipcMain.handle('posts:all-tags', () => {
    return getAllTags()
  })
}
