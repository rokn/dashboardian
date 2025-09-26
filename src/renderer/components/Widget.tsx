import { useCallback, useEffect, useRef, useState } from 'react'
import type { Theme, WidgetInstance, WidgetPlugin } from '../types'
import './Widget.css'

interface WidgetProps {
  widget: WidgetInstance
  plugin: WidgetPlugin
  theme: Theme
  isEinkMode: boolean
  isEditMode: boolean
  onOpenConfig: () => void
  onRemove: () => void
}

export function Widget({
  widget,
  plugin,
  theme,
  isEinkMode,
  isEditMode,
  onOpenConfig,
  onRemove
}: WidgetProps) {
  const [lastRefresh, setLastRefresh] = useState(Date.now())
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Handle refresh
  const refresh = useCallback(() => {
    setLastRefresh(Date.now())
  }, [])

  // Set up refresh interval
  useEffect(() => {
    if (widget.refreshInterval > 0) {
      refreshTimerRef.current = setInterval(refresh, widget.refreshInterval)
    }

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current)
      }
    }
  }, [widget.refreshInterval, refresh])

  const PluginComponent = plugin.component

  return (
    <div className="widget">
      {isEditMode && (
        <div className="widget-header widget-no-drag">
          <h3 className="widget-title">{plugin.name}</h3>
          <div className="widget-controls">
            <button
              className="widget-control-button"
              onClick={refresh}
              title="Refresh"
              aria-label="Refresh widget"
            >
              ↻
            </button>
            <button
              className="widget-control-button"
              onClick={onOpenConfig}
              title="Configure"
              aria-label="Configure widget"
            >
              ⚙
            </button>
            <button
              className="widget-control-button widget-control-remove"
              onClick={onRemove}
              title="Remove"
              aria-label="Remove widget"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="widget-content">
        <PluginComponent
          id={widget.id}
          size={widget.size}
          theme={theme}
          config={widget.config}
          onConfigChange={() => { }} // Config changes now handled via modal
          refreshInterval={widget.refreshInterval}
          onRefresh={refresh}
          isEinkMode={isEinkMode}
        />
      </div>

      {isEditMode && (
        <div className="widget-footer widget-no-drag">
          <span className="widget-refresh-time">
            Last updated: {new Date(lastRefresh).toLocaleTimeString()}
          </span>
        </div>
      )}
    </div>
  )
}
