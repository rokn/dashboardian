import React, { createContext, useContext, useEffect, useState } from 'react'
import { applyTheme, themes } from '../themes'
import type { Theme } from '../types'

interface ThemeContextType {
  theme: Theme
  themeName: string
  setTheme: (themeName: string) => void
  isEinkMode: boolean
  setEinkMode: (enabled: boolean) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

interface ThemeProviderProps {
  children: React.ReactNode
  defaultTheme?: string
}

export function ThemeProvider({ children, defaultTheme = 'dark' }: ThemeProviderProps) {
  const [themeName, setThemeName] = useState(defaultTheme)
  const [isEinkMode, setIsEinkMode] = useState(false)

  const theme = isEinkMode ? themes.eink : themes[themeName as keyof typeof themes] || themes.dark

  useEffect(() => {
    applyTheme(theme)

    // Save theme preference
    localStorage.setItem('dashboardian-theme', themeName)
    localStorage.setItem('dashboardian-eink-mode', isEinkMode.toString())

    // Update body class for e-ink mode
    if (isEinkMode) {
      document.body.classList.add('eink-mode')
    } else {
      document.body.classList.remove('eink-mode')
    }
  }, [theme, themeName, isEinkMode])

  useEffect(() => {
    // Load saved preferences
    const savedTheme = localStorage.getItem('dashboardian-theme')
    const savedEinkMode = localStorage.getItem('dashboardian-eink-mode')

    if (savedTheme && themes[savedTheme as keyof typeof themes]) {
      setThemeName(savedTheme)
    }

    if (savedEinkMode === 'true') {
      setIsEinkMode(true)
    }
  }, [])

  const handleSetTheme = (newThemeName: string) => {
    if (themes[newThemeName as keyof typeof themes]) {
      setThemeName(newThemeName)
    }
  }

  const handleSetEinkMode = (enabled: boolean) => {
    setIsEinkMode(enabled)
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeName: isEinkMode ? 'eink' : themeName,
        setTheme: handleSetTheme,
        isEinkMode,
        setEinkMode: handleSetEinkMode
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
