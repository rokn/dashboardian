// Widget Types
export type WidgetSize = 'small' | 'medium' | 'large' | 'full-width' | 'full-height' | 'full-screen'

export interface WidgetDimensions {
  w: number
  h: number
  minW?: number
  minH?: number
  maxW?: number
  maxH?: number
}

export interface WidgetPosition {
  x: number
  y: number
  w: number
  h: number
}

// Plugin Types
export interface WidgetPlugin {
  id: string
  name: string
  version: string
  description?: string
  author?: string
  supportedSizes: WidgetSize[]
  defaultSize: WidgetSize
  component: React.ComponentType<WidgetProps>
  configSchema?: ConfigSchema
  defaultConfig?: any
}

export interface WidgetProps {
  id: string
  size: WidgetSize
  theme: Theme
  config: any
  onConfigChange: (config: any) => void
  refreshInterval: number
  onRefresh?: () => void
  isEinkMode?: boolean
}

// Configuration Types
export interface ConfigSchema {
  type: 'object'
  properties: Record<string, ConfigProperty>
  required?: string[]
}

export interface ConfigProperty {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object'
  title: string
  description?: string
  default?: any
  enum?: any[]
  minimum?: number
  maximum?: number
}

// Theme Types
export interface Theme {
  name: string
  colors: {
    background: string
    surface: string
    primary: string
    secondary: string
    text: string
    textSecondary: string
    border: string
    error: string
    warning: string
    success: string
    info: string
  }
  spacing: {
    xs: string
    sm: string
    md: string
    lg: string
    xl: string
  }
  borderRadius: {
    sm: string
    md: string
    lg: string
  }
  fontSize: {
    xs: string
    sm: string
    md: string
    lg: string
    xl: string
  }
  fontFamily: {
    sans: string
    mono: string
  }
  shadows: {
    sm: string
    md: string
    lg: string
  }
}

// Dashboard Types
export interface DashboardConfig {
  id: string
  name: string
  theme: string
  widgets: WidgetInstance[]
  layout: WidgetPosition[]
  gridCols: number
  rowHeight: number
  isEinkMode: boolean
}

export interface WidgetInstance {
  id: string
  pluginId: string
  config: any
  size: WidgetSize
  refreshInterval: number
}

// Global Electron API
declare global {
  interface Window {
    electronAPI: {
      saveConfig: (config: DashboardConfig) => Promise<void>
      loadConfig: () => Promise<DashboardConfig | null>
      loadPlugins: () => Promise<WidgetPlugin[]>
      getSystemInfo: () => Promise<any>
      setTheme: (theme: string) => Promise<void>
      minimizeWindow: () => void
      maximizeWindow: () => void
      closeWindow: () => void
      openExternal: (url: string) => Promise<void>
    }
  }
}
