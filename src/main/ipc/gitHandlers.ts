import { ipcMain } from 'electron'
import { getStatus, stageAndCommit, push, pull } from '../services/gitService'

export function registerGitHandlers(): void {
  ipcMain.handle('git:status', () => {
    return getStatus()
  })

  ipcMain.handle('git:commit-and-push', async (_e, { message }: { message: string }) => {
    const commitResult = await stageAndCommit(message)
    if (!commitResult.success) return commitResult

    const pushResult = await push()
    return pushResult
  })

  ipcMain.handle('git:pull', () => {
    return pull()
  })
}
