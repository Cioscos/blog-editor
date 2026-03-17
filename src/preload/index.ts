import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { PostFrontmatter, AppConfig } from '../shared/types'

const api = {
  posts: {
    list: () => ipcRenderer.invoke('posts:list'),
    read: (slug: string, lang: 'it' | 'en') => ipcRenderer.invoke('posts:read', { slug, lang }),
    write: (slug: string, lang: 'it' | 'en', frontmatter: PostFrontmatter, content: string) =>
      ipcRenderer.invoke('posts:write', { slug, lang, frontmatter, content }),
    delete: (slug: string) => ipcRenderer.invoke('posts:delete', { slug }),
    calculateReadTime: (content: string) =>
      ipcRenderer.invoke('posts:calculate-read-time', { content }),
    generateSlug: (title: string) => ipcRenderer.invoke('posts:generate-slug', { title }),
    allTags: () => ipcRenderer.invoke('posts:all-tags')
  },
  git: {
    status: () => ipcRenderer.invoke('git:status'),
    commitAndPush: (message: string) => ipcRenderer.invoke('git:commit-and-push', { message }),
    pull: () => ipcRenderer.invoke('git:pull')
  },
  config: {
    get: () => ipcRenderer.invoke('config:get'),
    set: (partial: Partial<AppConfig>) => ipcRenderer.invoke('config:set', partial)
  }
}

export type BlogEditorAPI = typeof api

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
