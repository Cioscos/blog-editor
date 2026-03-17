import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import GitStatusBar from './GitStatusBar'

interface LayoutProps {
  children: ReactNode
  onPull: () => void
}

export default function Layout({ children, onPull }: LayoutProps) {
  return (
    <div className="flex h-screen flex-col bg-bg-primary">
      <div className="flex min-h-0 flex-1">
        <Sidebar onPull={onPull} />
        <main className="flex-1 overflow-hidden">{children}</main>
      </div>
      <GitStatusBar />
    </div>
  )
}
