import { readdirSync, readFileSync, writeFileSync, unlinkSync, statSync } from 'fs'
import { join } from 'path'
import matter from 'gray-matter'
import slugify from 'slugify'
import type { PostFrontmatter, PostFile, PostPair } from '../../shared/types'
import { getConfig } from './configService'

function postsDir(): string {
  return join(getConfig().repoPath, 'posts')
}

function serializeFrontmatter(fm: PostFrontmatter): string {
  const lines = [
    '---',
    `title: "${fm.title}"`,
    `date: "${fm.date}"`,
    `excerpt: "${fm.excerpt}"`,
    `tags: [${fm.tags.map((t) => `"${t}"`).join(', ')}]`,
    `readTime: ${fm.readTime}`
  ]
  if (fm.draft) lines.push('draft: true')
  lines.push('---')
  return lines.join('\n')
}

export function listPosts(): PostPair[] {
  const dir = postsDir()
  const files = readdirSync(dir).filter((f) => f.endsWith('.md'))

  const slugMap = new Map<string, PostPair>()

  for (const file of files) {
    const match = file.match(/^(.+)\.(it|en)\.md$/)
    if (!match) continue

    const [, slug, lang] = match as [string, string, 'it' | 'en']
    const filepath = join(dir, file)
    const raw = readFileSync(filepath, 'utf-8')
    const { data, content } = matter(raw)
    const fm = data as PostFrontmatter
    const stat = statSync(filepath)

    const postFile: PostFile = {
      slug,
      lang,
      frontmatter: fm,
      content: content.trim()
    }

    if (!slugMap.has(slug)) {
      slugMap.set(slug, {
        slug,
        it: null,
        en: null,
        isDraft: false,
        lastModified: stat.mtime.toISOString()
      })
    }

    const pair = slugMap.get(slug)!
    pair[lang] = postFile
    if (fm.draft) pair.isDraft = true
    if (stat.mtime.toISOString() > pair.lastModified) {
      pair.lastModified = stat.mtime.toISOString()
    }
  }

  return Array.from(slugMap.values()).sort(
    (a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
  )
}

export function readPost(slug: string, lang: 'it' | 'en'): PostFile {
  const filepath = join(postsDir(), `${slug}.${lang}.md`)
  const raw = readFileSync(filepath, 'utf-8')
  const { data, content } = matter(raw)
  return {
    slug,
    lang,
    frontmatter: data as PostFrontmatter,
    content: content.trim()
  }
}

export function writePost(
  slug: string,
  lang: 'it' | 'en',
  frontmatter: PostFrontmatter,
  content: string
): void {
  const filepath = join(postsDir(), `${slug}.${lang}.md`)
  const serialized = serializeFrontmatter(frontmatter) + '\n\n' + content + '\n'
  writeFileSync(filepath, serialized, 'utf-8')
}

export function deletePost(slug: string): void {
  const dir = postsDir()
  for (const lang of ['it', 'en'] as const) {
    const filepath = join(dir, `${slug}.${lang}.md`)
    try {
      unlinkSync(filepath)
    } catch {
      // file may not exist for this lang
    }
  }
}

export function calculateReadTime(content: string): number {
  const text = content
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]+`/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    .replace(/[#*_~>\-|]/g, '')
    .replace(/\[?\^\d+\]?/g, '')
    .trim()
  const wordCount = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(wordCount / 200))
}

export function generateSlug(title: string): string {
  return slugify(title, { lower: true, strict: true })
}

export function getAllTags(): string[] {
  const posts = listPosts()
  const tagSet = new Set<string>()
  for (const pair of posts) {
    for (const lang of [pair.it, pair.en]) {
      if (lang) {
        for (const tag of lang.frontmatter.tags) {
          tagSet.add(tag)
        }
      }
    }
  }
  return Array.from(tagSet).sort()
}
