import { useState, useEffect } from 'react'
import type { AppConfig } from '../../../shared/types'

export default function SettingsPage() {
  const [config, setConfig] = useState<AppConfig>({
    repoPath: '',
    gitAuthorName: '',
    gitAuthorEmail: ''
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    window.api.config.get().then(setConfig)
  }, [])

  const handleSave = async () => {
    await window.api.config.set(config)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="mx-auto max-w-lg p-8">
      <h2 className="mb-6 font-heading text-2xl text-text-primary">Settings</h2>

      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm text-text-secondary">Repository Path</label>
          <input
            value={config.repoPath}
            onChange={(e) => setConfig({ ...config, repoPath: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-text-secondary">Git Author Name</label>
          <input
            value={config.gitAuthorName}
            onChange={(e) => setConfig({ ...config, gitAuthorName: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-text-secondary">Git Author Email</label>
          <input
            value={config.gitAuthorEmail}
            onChange={(e) => setConfig({ ...config, gitAuthorEmail: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-cyan/50"
          />
        </div>

        <button
          onClick={handleSave}
          className="mt-2 self-start rounded-lg bg-neon-cyan/20 px-6 py-2 text-sm font-medium text-neon-cyan transition hover:bg-neon-cyan/30"
        >
          {saved ? 'Saved!' : 'Save'}
        </button>
      </div>
    </div>
  )
}
