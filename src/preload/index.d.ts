import { ElectronAPI } from '@electron-toolkit/preload'
import type { BlogEditorAPI } from './index'

declare global {
  interface Window {
    electron: ElectronAPI
    api: BlogEditorAPI
  }
}
