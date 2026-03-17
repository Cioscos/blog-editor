import { ipcMain } from 'electron'
import { getConfig, setConfig } from '../services/configService'
import type { AppConfig } from '../../shared/types'

export function registerConfigHandlers(): void {
  ipcMain.handle('config:get', () => {
    return getConfig()
  })

  ipcMain.handle('config:set', (_e, partial: Partial<AppConfig>) => {
    setConfig(partial)
  })
}
