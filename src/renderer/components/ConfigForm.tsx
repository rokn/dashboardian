import { ConfigForm as GitHubConfigForm } from '../../plugins/github-prs/ConfigForm'
import type { Theme, WidgetInstance, WidgetPlugin } from '../types'

interface ConfigFormProps {
  widget: WidgetInstance
  plugin: WidgetPlugin
  theme: Theme
  onConfigChange: (config: any) => void
  onRefreshIntervalChange: (interval: number) => void
  onSizeChange: (size: string) => void
}

export function ConfigForm({
  widget,
  plugin,
  theme,
  onConfigChange,
  onRefreshIntervalChange,
  onSizeChange
}: ConfigFormProps) {
  const renderConfigForm = () => {
    try {
      console.log('Rendering config form for plugin:', plugin.id)
      // For GitHub PRs plugin, use the custom form
      if (plugin.id === 'github-prs') {
        console.log('Using GitHub ConfigForm')
        return (
          <GitHubConfigForm
            config={widget.config}
            theme={theme}
            onChange={onConfigChange}
          />
        )
      }
    } catch (error) {
      console.error('Error rendering custom config form:', error)
      return (
        <div style={{ color: theme.colors.error }}>
          Error loading configuration form: {(error as Error).message}
        </div>
      )
    }

    // For other plugins, show a basic form based on schema
    if (!plugin.configSchema) return null

    return (
      <div>
        {Object.entries(plugin.configSchema.properties).map(([key, prop]: [string, any]) => (
          <div key={key} style={{ marginBottom: theme.spacing.md }}>
            <label style={{
              display: 'flex',
              flexDirection: 'column',
              gap: theme.spacing.xs,
              color: theme.colors.text,
              fontSize: theme.fontSize.sm,
              fontWeight: '500'
            }}>
              {prop.title || key}
              {prop.type === 'boolean' ? (
                <input
                  type="checkbox"
                  checked={widget.config[key] ?? prop.default}
                  onChange={(e) => onConfigChange({ ...widget.config, [key]: e.target.checked })}
                  style={{ width: 'auto' }}
                />
              ) : prop.type === 'number' ? (
                <input
                  type="number"
                  value={widget.config[key] ?? prop.default}
                  onChange={(e) => onConfigChange({ ...widget.config, [key]: parseFloat(e.target.value) })}
                  min={prop.minimum}
                  max={prop.maximum}
                  style={{
                    padding: theme.spacing.xs + ' ' + theme.spacing.sm,
                    backgroundColor: theme.colors.background,
                    color: theme.colors.text,
                    border: `1px solid ${theme.colors.border}`,
                    borderRadius: theme.borderRadius.sm,
                    fontSize: theme.fontSize.sm
                  }}
                />
              ) : (
                <input
                  type="text"
                  value={widget.config[key] ?? prop.default}
                  onChange={(e) => onConfigChange({ ...widget.config, [key]: e.target.value })}
                  style={{
                    padding: theme.spacing.xs + ' ' + theme.spacing.sm,
                    backgroundColor: theme.colors.background,
                    color: theme.colors.text,
                    border: `1px solid ${theme.colors.border}`,
                    borderRadius: theme.borderRadius.sm,
                    fontSize: theme.fontSize.sm
                  }}
                />
              )}
              {prop.description && (
                <span style={{
                  fontSize: theme.fontSize.xs,
                  color: theme.colors.textSecondary,
                  marginTop: theme.spacing.xs
                }}>
                  {prop.description}
                </span>
              )}
            </label>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg }}>
      <div>
        <h3 style={{
          fontSize: theme.fontSize.md,
          fontWeight: '600',
          marginBottom: theme.spacing.md,
          color: theme.colors.text
        }}>
          Widget Options
        </h3>

        <div style={{ marginBottom: theme.spacing.md }}>
          <label style={{
            display: 'flex',
            flexDirection: 'column',
            gap: theme.spacing.xs,
            color: theme.colors.text,
            fontSize: theme.fontSize.sm,
            fontWeight: '500'
          }}>
            Size
            <select
              value={widget.size}
              onChange={(e) => onSizeChange(e.target.value)}
              style={{
                padding: theme.spacing.xs + ' ' + theme.spacing.sm,
                backgroundColor: theme.colors.background,
                color: theme.colors.text,
                border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.borderRadius.sm,
                fontSize: theme.fontSize.sm,
                cursor: 'pointer'
              }}
            >
              {plugin.supportedSizes.map(size => (
                <option key={size} value={size}>
                  {size.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div style={{ marginBottom: theme.spacing.md }}>
          <label style={{
            display: 'flex',
            flexDirection: 'column',
            gap: theme.spacing.xs,
            color: theme.colors.text,
            fontSize: theme.fontSize.sm,
            fontWeight: '500'
          }}>
            Refresh Interval
            <select
              value={widget.refreshInterval}
              onChange={(e) => onRefreshIntervalChange(parseInt(e.target.value))}
              style={{
                padding: theme.spacing.xs + ' ' + theme.spacing.sm,
                backgroundColor: theme.colors.background,
                color: theme.colors.text,
                border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.borderRadius.sm,
                fontSize: theme.fontSize.sm,
                cursor: 'pointer'
              }}
            >
              <option value="0">Never</option>
              <option value="5000">5 seconds</option>
              <option value="10000">10 seconds</option>
              <option value="30000">30 seconds</option>
              <option value="60000">1 minute</option>
              <option value="300000">5 minutes</option>
              <option value="900000">15 minutes</option>
              <option value="1800000">30 minutes</option>
              <option value="3600000">1 hour</option>
            </select>
          </label>
        </div>
      </div>

      {plugin.configSchema && (
        <div>
          <h3 style={{
            fontSize: theme.fontSize.md,
            fontWeight: '600',
            marginBottom: theme.spacing.md,
            color: theme.colors.text
          }}>
            Widget Settings
          </h3>
          {renderConfigForm()}
        </div>
      )}
    </div>
  )
}
