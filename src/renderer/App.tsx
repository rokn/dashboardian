import React, { useEffect, useState } from 'react'
import { examplePlugin } from '../plugins/example'
import { githubPRsPlugin } from '../plugins/github-prs'
import { Dashboard } from './components/Dashboard'
import { ThemeProvider } from './components/ThemeProvider'
import { ConfigService } from './services/ConfigService'
import { pluginRegistry } from './services/PluginRegistry'
import type { DashboardConfig, WidgetPlugin } from './types'

export function App() {
  const [config, setConfig] = useState<DashboardConfig | null>(null)
  const [plugins, setPlugins] = useState<Map<string, WidgetPlugin>>(new Map())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load configuration and plugins on mount
  useEffect(() => {
    const loadApp = async () => {
      try {
        // Register built-in plugins
        pluginRegistry.register(examplePlugin)
        pluginRegistry.register(githubPRsPlugin)

        // TODO: Load external plugins dynamically
        // await pluginRegistry.loadFromDirectory('./plugins')

        // Get all registered plugins
        const loadedPlugins = pluginRegistry.getAll()
        setPlugins(loadedPlugins)

        // Load saved configuration or create default
        const savedConfig = ConfigService.load()
        const dashboardConfig = savedConfig || ConfigService.getDefault()

        setConfig(dashboardConfig)
        setLoading(false)
      } catch (err) {
        console.error('Failed to initialize app:', err)
        setError((err as Error).message)
        setLoading(false)
      }
    }

    loadApp()

    // Subscribe to plugin changes
    const unsubscribe = pluginRegistry.subscribe(() => {
      setPlugins(pluginRegistry.getAll())
    })

    return unsubscribe
  }, [])

  // Handle configuration changes
  const handleConfigChange = (newConfig: DashboardConfig) => {
    setConfig(newConfig)
    ConfigService.save(newConfig)
  }

  // Handle import/export
  const handleExport = () => {
    if (!config) return

    const jsonData = ConfigService.export(config)
    const blob = new Blob([jsonData], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dashboard-config-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedConfig = ConfigService.import(e.target?.result as string)
        setConfig(importedConfig)
        ConfigService.save(importedConfig)
      } catch (err) {
        alert('Failed to import configuration: ' + (err as Error).message)
      }
    }
    reader.readAsText(file)
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#0a0a0a',
        color: '#f3f4f6'
      }}>
        <h2>Loading Dashboard...</h2>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#0a0a0a',
        color: '#f3f4f6',
        padding: '2rem'
      }}>
        <h2 style={{ color: '#ef4444' }}>Error</h2>
        <p>{error}</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer'
          }}
        >
          Reload
        </button>
      </div>
    )
  }

  if (!config) {
    return <div>No configuration available</div>
  }

  return (
    <ThemeProvider defaultTheme={config.theme}>
      <div style={{ position: 'relative', width: '100%', height: '100vh' }}>
        <Dashboard
          config={config}
          plugins={plugins}
          onConfigChange={handleConfigChange}
        />

        {/* Import/Export buttons */}
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          display: 'flex',
          gap: '10px',
          zIndex: 1000
        }}>
          <button
            onClick={handleExport}
            style={{
              padding: '8px 16px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Export Config
          </button>
          <label style={{
            padding: '8px 16px',
            background: '#8b5cf6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px'
          }}>
            Import Config
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              style={{ display: 'none' }}
            />
          </label>
        </div>
      </div>
    </ThemeProvider>
  )
}
