import React, { useState } from 'react'
import { GitHubService } from './githubService'

interface ConfigFormProps {
  config: any
  theme: any
  onChange: (config: any) => void
}

export const ConfigForm: React.FC<ConfigFormProps> = ({ config, theme, onChange }) => {
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  console.log('GitHub ConfigForm rendering with theme:', theme)
  const styles = getStyles(theme)

  const handleChange = (field: string, value: any) => {
    onChange({ ...config, [field]: value })
    setTestResult(null) // Clear test result when config changes
  }

  const testConnection = async () => {
    if (!config.token || !config.owner || !config.repo) {
      setTestResult({ success: false, message: 'Please fill in all required fields' })
      return
    }

    setTesting(true)
    setTestResult(null)

    try {
      const github = new GitHubService(config.token)
      const isValid = await github.testConnection(config.owner, config.repo)

      if (isValid) {
        setTestResult({ success: true, message: 'Connection successful!' })
      } else {
        setTestResult({ success: false, message: 'Invalid repository or token' })
      }
    } catch (error) {
      setTestResult({ success: false, message: 'Connection failed: ' + (error as Error).message })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
      <div>
        <label style={styles.label}>
          GitHub Personal Access Token*
          <input
            type="password"
            value={config.token || ''}
            onChange={(e) => handleChange('token', e.target.value)}
            placeholder="ghp_xxxxxxxxxxxx"
            style={{ ...styles.input, borderColor: theme.colors.border }}
          />
        </label>
        <a
          href="https://github.com/settings/tokens/new?scopes=repo"
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...styles.link, color: theme.colors.primary }}
        >
          Create a new token →
        </a>
      </div>

      <div style={{ display: 'flex', gap: theme.spacing.sm }}>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>
            Repository Owner*
            <input
              type="text"
              value={config.owner || ''}
              onChange={(e) => handleChange('owner', e.target.value)}
              placeholder="octocat"
              style={{ ...styles.input, borderColor: theme.colors.border }}
            />
          </label>
        </div>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>
            Repository Name*
            <input
              type="text"
              value={config.repo || ''}
              onChange={(e) => handleChange('repo', e.target.value)}
              placeholder="hello-world"
              style={{ ...styles.input, borderColor: theme.colors.border }}
            />
          </label>
        </div>
      </div>

      <div>
        <button
          onClick={testConnection}
          disabled={testing}
          style={{
            ...styles.button,
            backgroundColor: theme.colors.primary,
            opacity: testing ? 0.6 : 1
          }}
        >
          {testing ? 'Testing...' : 'Test Connection'}
        </button>
        {testResult && (
          <div style={{
            marginTop: theme.spacing.sm,
            padding: theme.spacing.sm,
            borderRadius: theme.borderRadius.sm,
            backgroundColor: testResult.success ? theme.colors.success + '20' : theme.colors.error + '20',
            color: testResult.success ? theme.colors.success : theme.colors.error
          }}>
            {testResult.message}
          </div>
        )}
      </div>

      <div style={{ borderTop: `1px solid ${theme.colors.border}`, paddingTop: theme.spacing.md }}>
        <h4 style={{ ...styles.sectionTitle, color: theme.colors.text }}>Display Options</h4>

        <label style={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={config.showAvatars ?? true}
            onChange={(e) => handleChange('showAvatars', e.target.checked)}
          />
          Show user avatars
        </label>

        <label style={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={config.showLabels ?? true}
            onChange={(e) => handleChange('showLabels', e.target.checked)}
          />
          Show PR labels
        </label>

        <label style={styles.label}>
          Maximum PRs to display
          <input
            type="number"
            value={config.maxPRs || 10}
            onChange={(e) => handleChange('maxPRs', parseInt(e.target.value) || 10)}
            min="1"
            max="50"
            style={{ ...styles.input, borderColor: theme.colors.border }}
          />
        </label>
      </div>

      <div style={{
        padding: theme.spacing.sm,
        backgroundColor: theme.colors.info + '20',
        borderRadius: theme.borderRadius.sm,
        fontSize: theme.fontSize.sm,
        color: theme.colors.text
      }}>
        <strong>Note:</strong> Your token needs the "repo" scope to read pull requests.
        The token is stored locally and never sent anywhere except GitHub's API.
      </div>
    </div>
  )
}

const getStyles = (theme: any) => ({
  label: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
    fontSize: theme.fontSize.sm,
    fontWeight: '500'
  },
  input: {
    padding: theme.spacing.sm,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: theme.borderRadius.sm,
    fontSize: theme.fontSize.sm,
    backgroundColor: theme.colors.background,
    color: theme.colors.text,
    width: '100%'
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    fontSize: theme.fontSize.sm
  },
  button: {
    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
    border: 'none',
    borderRadius: theme.borderRadius.sm,
    color: 'white',
    fontSize: theme.fontSize.sm,
    fontWeight: '500',
    cursor: 'pointer',
    width: '100%'
  },
  link: {
    fontSize: theme.fontSize.xs,
    textDecoration: 'none'
  },
  sectionTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    marginBottom: theme.spacing.md
  }
})
