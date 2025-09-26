import type { Theme } from '../types'

export const darkTheme: Theme = {
  name: 'dark',
  colors: {
    background: '#0a0a0a',
    surface: '#1a1a1a',
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    text: '#f3f4f6',
    textSecondary: '#9ca3af',
    border: '#374151',
    error: '#ef4444',
    warning: '#f59e0b',
    success: '#10b981',
    info: '#3b82f6'
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem'
  },
  borderRadius: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem'
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem'
  },
  fontFamily: {
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'Menlo, Monaco, Consolas, "Courier New", monospace'
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
  }
}

export const lightTheme: Theme = {
  name: 'light',
  colors: {
    background: '#ffffff',
    surface: '#f9fafb',
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    text: '#111827',
    textSecondary: '#6b7280',
    border: '#e5e7eb',
    error: '#ef4444',
    warning: '#f59e0b',
    success: '#10b981',
    info: '#3b82f6'
  },
  spacing: darkTheme.spacing,
  borderRadius: darkTheme.borderRadius,
  fontSize: darkTheme.fontSize,
  fontFamily: darkTheme.fontFamily,
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
  }
}

export const einkTheme: Theme = {
  name: 'eink',
  colors: {
    background: '#ffffff',
    surface: '#f5f5f5',
    primary: '#000000',
    secondary: '#333333',
    text: '#000000',
    textSecondary: '#666666',
    border: '#cccccc',
    error: '#000000',
    warning: '#333333',
    success: '#000000',
    info: '#333333'
  },
  spacing: darkTheme.spacing,
  borderRadius: darkTheme.borderRadius,
  fontSize: darkTheme.fontSize,
  fontFamily: darkTheme.fontFamily,
  shadows: {
    sm: 'none',
    md: 'none',
    lg: 'none'
  }
}

export const themes = {
  dark: darkTheme,
  light: lightTheme,
  eink: einkTheme
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement

  // Apply color variables
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`, value)
  })

  // Apply spacing variables
  Object.entries(theme.spacing).forEach(([key, value]) => {
    root.style.setProperty(`--spacing-${key}`, value)
  })

  // Apply border radius variables
  Object.entries(theme.borderRadius).forEach(([key, value]) => {
    root.style.setProperty(`--radius-${key}`, value)
  })

  // Apply font size variables
  Object.entries(theme.fontSize).forEach(([key, value]) => {
    root.style.setProperty(`--font-size-${key}`, value)
  })

  // Apply font family variables
  Object.entries(theme.fontFamily).forEach(([key, value]) => {
    root.style.setProperty(`--font-${key}`, value)
  })

  // Apply shadow variables
  Object.entries(theme.shadows).forEach(([key, value]) => {
    root.style.setProperty(`--shadow-${key}`, value)
  })
}
