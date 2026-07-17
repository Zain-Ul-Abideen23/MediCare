'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/lib/store'

export function ThemeBootstrap() {
  const theme = useAppStore((s) => s.theme)
  const setTheme = useAppStore((s) => s.setTheme)

  useEffect(() => {
    // On first mount, read persisted theme or system preference
    const stored = localStorage.getItem('medicare-app-store')
    let initial: 'light' | 'dark' = 'light'
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed?.state?.theme) initial = parsed.state.theme
      } catch {
        // ignore
      }
    } else if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      initial = 'dark'
    }
    setTheme(initial)
     
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return null
}
