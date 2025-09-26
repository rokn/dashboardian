import React, { useEffect, useState } from 'react'
import type { WidgetPlugin, WidgetProps } from '../../renderer/types'

// Example Widget Component
const ExampleWidget: React.FC<WidgetProps> = ({
  id,
  size,
  theme,
  config,
  onConfigChange,
  refreshInterval,
  onRefresh,
  isEinkMode
}) => {
  const [counter, setCounter] = useState(config.initialValue || 0)
  const [lastUpdate, setLastUpdate] = useState(new Date())

  // Handle refresh
  useEffect(() => {
    if (onRefresh) {
      const originalRefresh = onRefresh
      onRefresh = () => {
        setLastUpdate(new Date())
        originalRefresh()
      }
    }
  }, [onRefresh])

  // Save counter value to config
  useEffect(() => {
    onConfigChange({ ...config, initialValue: counter })
  }, [counter])

  const increment = () => setCounter(c => c + 1)
  const decrement = () => setCounter(c => c - 1)
  const reset = () => setCounter(config.initialValue || 0)

  // Size-based content rendering
  const renderContent = () => {
    switch (size) {
      case 'small':
        return (
          <div style={styles.small}>
            <h2 style={{ color: theme.colors.text }}>{counter}</h2>
            <div style={styles.buttonGroup}>
              <button onClick={increment} style={getButtonStyle(theme)}>+</button>
              <button onClick={decrement} style={getButtonStyle(theme)}>-</button>
            </div>
          </div>
        )

      case 'medium':
      case 'large':
      case 'full-width':
        return (
          <div style={styles.medium}>
            <h2 style={{ color: theme.colors.text, marginBottom: theme.spacing.md }}>
              Counter: {counter}
            </h2>
            <div style={styles.buttonGroup}>
              <button onClick={increment} style={getButtonStyle(theme)}>Increment</button>
              <button onClick={decrement} style={getButtonStyle(theme)}>Decrement</button>
              <button onClick={reset} style={getButtonStyle(theme)}>Reset</button>
            </div>
            <p style={{
              color: theme.colors.textSecondary,
              fontSize: theme.fontSize.sm,
              marginTop: theme.spacing.md
            }}>
              Size: {size} | Theme: {theme.name}
            </p>
          </div>
        )

      case 'full-height':
      case 'full-screen':
        return (
          <div style={styles.large}>
            <h1 style={{ color: theme.colors.text, fontSize: '3rem' }}>{counter}</h1>
            <div style={{ ...styles.buttonGroup, gap: theme.spacing.md }}>
              <button onClick={increment} style={getLargeButtonStyle(theme)}>
                + Increment
              </button>
              <button onClick={decrement} style={getLargeButtonStyle(theme)}>
                - Decrement
              </button>
              <button onClick={reset} style={getLargeButtonStyle(theme)}>
                ↺ Reset
              </button>
            </div>
            <div style={{ marginTop: theme.spacing.xl }}>
              <p style={{ color: theme.colors.textSecondary }}>
                Widget ID: {id}
              </p>
              <p style={{ color: theme.colors.textSecondary }}>
                Refresh Interval: {refreshInterval}ms
              </p>
              <p style={{ color: theme.colors.textSecondary }}>
                E-ink Mode: {isEinkMode ? 'Enabled' : 'Disabled'}
              </p>
              <p style={{ color: theme.colors.textSecondary }}>
                Last Update: {lastUpdate.toLocaleTimeString()}
              </p>
            </div>
          </div>
        )

      default:
        return <div>Unknown size</div>
    }
  }

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.md,
      backgroundColor: theme.colors.background
    }}>
      {renderContent()}
    </div>
  )
}

// Styles
const styles = {
  small: {
    textAlign: 'center' as const,
  },
  medium: {
    textAlign: 'center' as const,
  },
  large: {
    textAlign: 'center' as const,
  },
  buttonGroup: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'center',
    flexWrap: 'wrap' as const,
  }
}

const getButtonStyle = (theme: any) => ({
  padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
  backgroundColor: theme.colors.primary,
  color: 'white',
  border: 'none',
  borderRadius: theme.borderRadius.sm,
  cursor: 'pointer',
  fontSize: theme.fontSize.sm,
  transition: 'all 0.2s ease',
  ':hover': {
    opacity: 0.8
  }
})

const getLargeButtonStyle = (theme: any) => ({
  padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
  backgroundColor: theme.colors.primary,
  color: 'white',
  border: 'none',
  borderRadius: theme.borderRadius.md,
  cursor: 'pointer',
  fontSize: theme.fontSize.md,
  fontWeight: '500',
  transition: 'all 0.2s ease',
  ':hover': {
    opacity: 0.8
  }
})

// Plugin Definition
export const examplePlugin: WidgetPlugin = {
  id: 'example-counter',
  name: 'Example Counter',
  version: '1.0.0',
  description: 'A simple counter widget demonstrating the plugin system',
  author: 'Dashboardian',
  supportedSizes: ['small', 'medium', 'large', 'full-width', 'full-height', 'full-screen'],
  defaultSize: 'medium',
  component: ExampleWidget,
  configSchema: {
    type: 'object',
    properties: {
      initialValue: {
        type: 'number',
        title: 'Initial Value',
        description: 'The starting value for the counter',
        default: 0,
        minimum: -999,
        maximum: 999
      },
      step: {
        type: 'number',
        title: 'Step',
        description: 'Amount to increment/decrement',
        default: 1,
        minimum: 1,
        maximum: 100
      },
      showReset: {
        type: 'boolean',
        title: 'Show Reset Button',
        description: 'Whether to show the reset button',
        default: true
      }
    }
  },
  defaultConfig: {
    initialValue: 0,
    step: 1,
    showReset: true
  }
}
