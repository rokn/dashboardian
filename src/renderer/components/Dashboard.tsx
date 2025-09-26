import { useCallback, useEffect, useState } from 'react'
import type { Layout } from 'react-grid-layout'
import GridLayout from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import type { DashboardConfig, WidgetInstance, WidgetPlugin, WidgetPosition } from '../types'
import { ConfigForm } from './ConfigForm'
import './Dashboard.css'
import { ErrorBoundary } from './ErrorBoundary'
import { Modal } from './Modal'
import { useTheme } from './ThemeProvider'
import { Widget } from './Widget'

interface DashboardProps {
  config: DashboardConfig
  plugins: Map<string, WidgetPlugin>
  onConfigChange: (config: DashboardConfig) => void
}

// Size mappings for the grid
const SIZE_MAPPINGS = {
  small: { w: 2, h: 2 },
  medium: { w: 4, h: 3 },
  large: { w: 6, h: 4 },
  'full-width': { w: 12, h: 3 },
  'full-height': { w: 4, h: 8 },
  'full-screen': { w: 12, h: 8 }
}

export function Dashboard({ config, plugins, onConfigChange }: DashboardProps) {
  const { theme, isEinkMode } = useTheme()
  const [containerWidth, setContainerWidth] = useState(1200)
  const [isDragging, setIsDragging] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [configuringWidget, setConfiguringWidget] = useState<{
    widget: WidgetInstance
    plugin: WidgetPlugin
  } | null>(null)

  // Calculate responsive breakpoints
  useEffect(() => {
    const updateWidth = () => {
      const container = document.getElementById('dashboard-container')
      if (container) {
        setContainerWidth(container.offsetWidth)
      }
    }

    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [])

  const handleLayoutChange = useCallback((newLayout: Layout[]) => {
    if (isDragging) return // Don't save during drag

    const updatedConfig: DashboardConfig = {
      ...config,
      layout: newLayout.map(item => ({
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h
      }))
    }
    onConfigChange(updatedConfig)
  }, [config, onConfigChange, isDragging])

  const handleWidgetConfigChange = useCallback((widgetId: string, newConfig: any) => {
    const updatedWidgets = config.widgets.map(widget =>
      widget.id === widgetId ? { ...widget, config: newConfig } : widget
    )
    const updatedConfig = {
      ...config,
      widgets: updatedWidgets
    }
    onConfigChange(updatedConfig)

    // Update the configuringWidget state to keep the modal in sync
    if (configuringWidget && configuringWidget.widget.id === widgetId) {
      const updatedWidget = updatedWidgets.find(w => w.id === widgetId)
      if (updatedWidget) {
        setConfiguringWidget({
          ...configuringWidget,
          widget: updatedWidget
        })
      }
    }
  }, [config, onConfigChange, configuringWidget])

  const handleWidgetRefreshIntervalChange = useCallback((widgetId: string, refreshInterval: number) => {
    const updatedWidgets = config.widgets.map(widget =>
      widget.id === widgetId ? { ...widget, refreshInterval } : widget
    )
    const updatedConfig = {
      ...config,
      widgets: updatedWidgets
    }
    onConfigChange(updatedConfig)

    // Update the configuringWidget state to keep the modal in sync
    if (configuringWidget && configuringWidget.widget.id === widgetId) {
      const updatedWidget = updatedWidgets.find(w => w.id === widgetId)
      if (updatedWidget) {
        setConfiguringWidget({
          ...configuringWidget,
          widget: updatedWidget
        })
      }
    }
  }, [config, onConfigChange, configuringWidget])

  const handleWidgetSizeChange = useCallback((widgetId: string, newSize: string) => {
    const updatedWidgets = config.widgets.map(widget =>
      widget.id === widgetId ? { ...widget, size: newSize as any } : widget
    )

    // Update layout for the resized widget
    const sizeMapping = SIZE_MAPPINGS[newSize as keyof typeof SIZE_MAPPINGS]
    const widgetIndex = config.widgets.findIndex(w => w.id === widgetId)
    const updatedLayout = [...config.layout]
    if (widgetIndex >= 0 && sizeMapping) {
      updatedLayout[widgetIndex] = {
        x: updatedLayout[widgetIndex]?.x ?? 0,
        y: updatedLayout[widgetIndex]?.y ?? 0,
        w: sizeMapping.w,
        h: sizeMapping.h
      }
    }

    const updatedConfig = {
      ...config,
      widgets: updatedWidgets,
      layout: updatedLayout
    }
    onConfigChange(updatedConfig)

    // Update the configuringWidget state to keep the modal in sync
    if (configuringWidget && configuringWidget.widget.id === widgetId) {
      const updatedWidget = updatedWidgets.find(w => w.id === widgetId)
      if (updatedWidget) {
        setConfiguringWidget({
          ...configuringWidget,
          widget: updatedWidget
        })
      }
    }
  }, [config, onConfigChange, configuringWidget])

  const addWidget = useCallback((pluginId: string) => {
    const plugin = plugins.get(pluginId)
    if (!plugin) return

    const newWidget: WidgetInstance = {
      id: `widget-${Date.now()}`,
      pluginId,
      config: plugin.defaultConfig || {},
      size: plugin.defaultSize,
      refreshInterval: 60000 // Default 1 minute
    }

    const sizeMapping = SIZE_MAPPINGS[plugin.defaultSize]
    const newPosition: WidgetPosition = {
      x: 0,
      y: 0,
      w: sizeMapping.w,
      h: sizeMapping.h
    }

    onConfigChange({
      ...config,
      widgets: [...config.widgets, newWidget],
      layout: [...config.layout, newPosition]
    })
  }, [config, plugins, onConfigChange])

  const removeWidget = useCallback((widgetId: string) => {
    const widgetIndex = config.widgets.findIndex(w => w.id === widgetId)
    if (widgetIndex === -1) return

    const updatedWidgets = config.widgets.filter(w => w.id !== widgetId)
    const updatedLayout = config.layout.filter((_, index) => index !== widgetIndex)

    onConfigChange({
      ...config,
      widgets: updatedWidgets,
      layout: updatedLayout
    })
  }, [config, onConfigChange])

  const openWidgetConfig = useCallback((widgetId: string) => {
    const widget = config.widgets.find(w => w.id === widgetId)
    const plugin = widget ? plugins.get(widget.pluginId) : null

    if (widget && plugin) {
      setConfiguringWidget({ widget, plugin })
    }
  }, [config.widgets, plugins])

  const gridLayout = config.widgets.map((widget, index) => {
    const plugin = plugins.get(widget.pluginId)
    const layout = config.layout[index]
    const sizeMapping = SIZE_MAPPINGS[widget.size]

    return {
      i: widget.id,
      x: layout?.x || 0,
      y: layout?.y || 0,
      w: layout?.w || sizeMapping.w,
      h: layout?.h || sizeMapping.h,
      minW: sizeMapping.w,
      minH: sizeMapping.h,
      maxW: widget.size === 'full-width' || widget.size === 'full-screen' ? 12 : undefined,
      maxH: widget.size === 'full-height' || widget.size === 'full-screen' ? 8 : undefined
    }
  })

  return (
    <div id="dashboard-container" className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="dashboard-actions">
          <button
            onClick={() => setIsEditMode(!isEditMode)}
            className={`edit-mode-toggle ${isEditMode ? 'active' : ''}`}
          >
            {isEditMode ? '✓ Exit Edit Mode' : '✏️ Edit Mode'}
          </button>
          {isEditMode && (
            <select
              onChange={(e) => addWidget(e.target.value)}
              value=""
              className="add-widget-select"
            >
              <option value="" disabled>Add Widget</option>
              {Array.from(plugins.entries()).map(([id, plugin]) => (
                <option key={id} value={id}>{plugin.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <GridLayout
        className={`dashboard-grid ${isEditMode ? 'edit-mode' : ''}`}
        layout={gridLayout}
        cols={config.gridCols}
        rowHeight={config.rowHeight}
        width={containerWidth}
        margin={[16, 16]}
        containerPadding={[16, 16]}
        onLayoutChange={handleLayoutChange}
        onDragStart={() => setIsDragging(true)}
        onDragStop={() => setIsDragging(false)}
        onResizeStart={() => setIsDragging(true)}
        onResizeStop={() => setIsDragging(false)}
        isDraggable={isEditMode && !isEinkMode}
        isResizable={isEditMode && !isEinkMode}
        compactType={null}
        preventCollision={false}
        draggableCancel=".widget-no-drag"
      >
        {config.widgets.map((widget, index) => {
          const plugin = plugins.get(widget.pluginId)
          if (!plugin) return null

          return (
            <div key={widget.id} className="widget-container">
              <Widget
                widget={widget}
                plugin={plugin}
                theme={theme}
                isEinkMode={isEinkMode}
                isEditMode={isEditMode}
                onOpenConfig={() => openWidgetConfig(widget.id)}
                onRemove={() => removeWidget(widget.id)}
              />
            </div>
          )
        })}
      </GridLayout>

      {configuringWidget && (
        <Modal
          isOpen={true}
          onClose={() => setConfiguringWidget(null)}
          title={`Configure ${configuringWidget.plugin.name}`}
        >
          <ErrorBoundary>
            <ConfigForm
              widget={configuringWidget.widget}
              plugin={configuringWidget.plugin}
              theme={theme}
              onConfigChange={(newConfig) => handleWidgetConfigChange(configuringWidget.widget.id, newConfig)}
              onRefreshIntervalChange={(interval) => handleWidgetRefreshIntervalChange(configuringWidget.widget.id, interval)}
              onSizeChange={(newSize) => handleWidgetSizeChange(configuringWidget.widget.id, newSize)}
            />
          </ErrorBoundary>
        </Modal>
      )}
    </div>
  )
}
