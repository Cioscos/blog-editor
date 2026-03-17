import git from 'isomorphic-git'
import fs from 'fs'
import { execFile } from 'child_process'
import { promisify } from 'util'
import type { GitFileStatus } from '../../shared/types'
import { getConfig } from './configService'

const execFileAsync = promisify(execFile)

function repoDir(): string {
  return getConfig().repoPath
}

export async function getStatus(): Promise<GitFileStatus[]> {
  const dir = repoDir()
  const matrix = await git.statusMatrix({ fs, dir })
  const results: GitFileStatus[] = []

  for (const [filepath, head, workdir, stage] of matrix) {
    // Skip unchanged files
    if (head === 1 && workdir === 1 && stage === 1) continue

    let status = 'unknown'
    if (head === 0 && workdir === 2) status = 'new'
    else if (head === 1 && workdir === 2) status = 'modified'
    else if (head === 1 && workdir === 0) status = 'deleted'
    else if (head === 0 && workdir === 0 && stage === 0) continue
    else status = `${head}/${workdir}/${stage}`

    results.push({ filepath, status })
  }

  return results
}

export async function stageAndCommit(
  message: string
): Promise<{ success: boolean; message: string }> {
  const dir = repoDir()
  const config = getConfig()

  try {
    const matrix = await git.statusMatrix({ fs, dir })

    for (const [filepath, head, workdir] of matrix) {
      if (head === 1 && workdir === 1) continue
      if (workdir === 0) {
        await git.remove({ fs, dir, filepath })
      } else {
        await git.add({ fs, dir, filepath })
      }
    }

    const sha = await git.commit({
      fs,
      dir,
      message,
      author: {
        name: config.gitAuthorName,
        email: config.gitAuthorEmail
      }
    })

    return { success: true, message: `Commit ${sha.slice(0, 7)}` }
  } catch (err) {
    return { success: false, message: String(err) }
  }
}

export async function push(): Promise<{ success: boolean; message: string }> {
  try {
    const { stdout, stderr } = await execFileAsync('git', ['push'], { cwd: repoDir() })
    return { success: true, message: stdout || stderr || 'Push completed' }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, message: msg }
  }
}

export async function pull(): Promise<{ success: boolean; message: string }> {
  try {
    const { stdout, stderr } = await execFileAsync('git', ['pull'], { cwd: repoDir() })
    return { success: true, message: stdout || stderr || 'Pull completed' }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, message: msg }
  }
}
