import { app } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import type { AppConfig } from '../../shared/types'

const CONFIG_FILE = 'blog-editor-config.json'

function getConfigPath(): string {
  return join(app.getPath('userData'), CONFIG_FILE)
}

const defaultConfig: AppConfig = {
  repoPath: '/home/claudio-ubuntu/Progetti/blog-content',
  gitAuthorName: 'Claudio Ciccarone',
  gitAuthorEmail: ''
}

export function getConfig(): AppConfig {
  const configPath = getConfigPath()
  if (!existsSync(configPath)) {
    return { ...defaultConfig }
  }
  try {
    const raw = readFileSync(configPath, 'utf-8')
    return { ...defaultConfig, ...JSON.parse(raw) }
  } catch {
    return { ...defaultConfig }
  }
}

export function setConfig(partial: Partial<AppConfig>): void {
  const current = getConfig()
  const updated = { ...current, ...partial }
  writeFileSync(getConfigPath(), JSON.stringify(updated, null, 2), 'utf-8')
}
