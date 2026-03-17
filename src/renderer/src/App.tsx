import { useEffect, useCallback } from 'react'
import { useEditorStore } from './store/editorStore'
import { usePosts } from './hooks/usePosts'
import { useTags } from './hooks/useTags'
import Layout from './components/Layout'
import EditorPage from './pages/EditorPage'
import SettingsPage from './pages/SettingsPage'

function App(): React.JSX.Element {
  const currentView = useEditorStore((s) => s.currentView)
  const setGitMessage = useEditorStore((s) => s.setGitMessage)
  const { refresh: refreshPosts } = usePosts()
  const { allTags, refresh: refreshTags } = useTags()

  useEffect(() => {
    refreshPosts()
    refreshTags()
  }, [refreshPosts, refreshTags])

  const handlePull = useCallback(async () => {
    setGitMessage('Pulling...')
    const result = await window.api.git.pull()
    setGitMessage(result.message)
    if (result.success) {
      await refreshPosts()
      await refreshTags()
    }
  }, [setGitMessage, refreshPosts, refreshTags])

  return (
    <Layout onPull={handlePull}>
      {currentView === 'editor' ? <EditorPage allTags={allTags} /> : <SettingsPage />}
    </Layout>
  )
}

export default App
