import type { WidgetPlugin } from '../types'

export class PluginRegistry {
  private plugins: Map<string, WidgetPlugin> = new Map()
  private listeners: Set<() => void> = new Set()

  /**
   * Register a new plugin
   */
  register(plugin: WidgetPlugin): void {
    if (this.plugins.has(plugin.id)) {
      console.warn(`Plugin with id "${plugin.id}" is already registered. Overwriting...`)
    }

    // Validate plugin
    this.validatePlugin(plugin)

    this.plugins.set(plugin.id, plugin)
    this.notifyListeners()

    console.log(`Plugin "${plugin.name}" (${plugin.id}) registered successfully`)
  }

  /**
   * Unregister a plugin
   */
  unregister(pluginId: string): void {
    if (this.plugins.delete(pluginId)) {
      this.notifyListeners()
      console.log(`Plugin "${pluginId}" unregistered successfully`)
    }
  }

  /**
   * Get a plugin by ID
   */
  get(pluginId: string): WidgetPlugin | undefined {
    return this.plugins.get(pluginId)
  }

  /**
   * Get all registered plugins
   */
  getAll(): Map<string, WidgetPlugin> {
    return new Map(this.plugins)
  }

  /**
   * Check if a plugin is registered
   */
  has(pluginId: string): boolean {
    return this.plugins.has(pluginId)
  }

  /**
   * Subscribe to plugin registry changes
   */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /**
   * Load plugins from a directory (for future use)
   */
  async loadFromDirectory(directory: string): Promise<void> {
    // This would be implemented to dynamically load plugins
    // For now, plugins are manually registered
    console.log(`Loading plugins from ${directory}...`)
  }

  /**
   * Validate plugin structure
   */
  private validatePlugin(plugin: WidgetPlugin): void {
    const required = ['id', 'name', 'version', 'supportedSizes', 'defaultSize', 'component']

    for (const field of required) {
      if (!(field in plugin)) {
        throw new Error(`Plugin validation failed: missing required field "${field}"`)
      }
    }

    if (!plugin.supportedSizes.length) {
      throw new Error('Plugin must support at least one size')
    }

    if (!plugin.supportedSizes.includes(plugin.defaultSize)) {
      throw new Error('Default size must be in supported sizes')
    }

    if (typeof plugin.component !== 'function') {
      throw new Error('Plugin component must be a React component')
    }
  }

  /**
   * Notify all listeners of changes
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener())
  }
}

// Create singleton instance
export const pluginRegistry = new PluginRegistry()
