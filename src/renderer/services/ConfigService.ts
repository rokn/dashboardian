import type { DashboardConfig } from '../types'

const CONFIG_KEY = 'dashboardian-config'
const CONFIG_VERSION = '1.0.0'

export interface StoredConfig {
  version: string
  data: DashboardConfig
  lastUpdated: string
}

export class ConfigService {
  /**
   * Save dashboard configuration to local storage
   */
  static save(config: DashboardConfig): void {
    try {
      const storedConfig: StoredConfig = {
        version: CONFIG_VERSION,
        data: config,
        lastUpdated: new Date().toISOString()
      }

      localStorage.setItem(CONFIG_KEY, JSON.stringify(storedConfig))
      console.log('Configuration saved successfully')
    } catch (error) {
      console.error('Failed to save configuration:', error)
      throw new Error('Failed to save dashboard configuration')
    }
  }

  /**
   * Load dashboard configuration from local storage
   */
  static load(): DashboardConfig | null {
    try {
      const stored = localStorage.getItem(CONFIG_KEY)
      if (!stored) {
        return null
      }

      const storedConfig: StoredConfig = JSON.parse(stored)

      // Check version compatibility
      if (storedConfig.version !== CONFIG_VERSION) {
        console.warn(`Configuration version mismatch. Expected ${CONFIG_VERSION}, got ${storedConfig.version}`)
        // In the future, we could implement migration here
      }

      return storedConfig.data
    } catch (error) {
      console.error('Failed to load configuration:', error)
      return null
    }
  }

  /**
   * Delete saved configuration
   */
  static clear(): void {
    localStorage.removeItem(CONFIG_KEY)
    console.log('Configuration cleared')
  }

  /**
   * Export configuration as JSON
   */
  static export(config: DashboardConfig): string {
    const exportData = {
      version: CONFIG_VERSION,
      exported: new Date().toISOString(),
      config
    }
    return JSON.stringify(exportData, null, 2)
  }

  /**
   * Import configuration from JSON
   */
  static import(jsonString: string): DashboardConfig {
    try {
      const data = JSON.parse(jsonString)

      if (!data.config) {
        throw new Error('Invalid configuration format')
      }

      // Validate required fields
      const required = ['id', 'name', 'theme', 'widgets', 'layout']
      for (const field of required) {
        if (!(field in data.config)) {
          throw new Error(`Missing required field: ${field}`)
        }
      }

      return data.config
    } catch (error) {
      console.error('Failed to import configuration:', error)
      throw new Error('Failed to import configuration: ' + (error as Error).message)
    }
  }

  /**
   * Get default configuration
   */
  static getDefault(): DashboardConfig {
    return {
      id: `dashboard-${Date.now()}`,
      name: 'My Dashboard',
      theme: 'dark',
      widgets: [],
      layout: [],
      gridCols: 12,
      rowHeight: 60,
      isEinkMode: false
    }
  }
}
