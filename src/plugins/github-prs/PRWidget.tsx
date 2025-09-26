import React, { useEffect, useState } from 'react'
import type { WidgetProps } from '../../renderer/types'
import type { GitHubPR, PRCheck, ReviewStatus } from './githubService'
import { GitHubService } from './githubService'

interface PRWithStatus extends GitHubPR {
  checks?: PRCheck[]
  reviews?: ReviewStatus[]
}

interface PRWidgetConfig {
  token: string
  owner: string
  repo: string
  showAvatars: boolean
  showLabels: boolean
  maxPRs: number
  dismissedPRs: number[] // Array of PR numbers that have been dismissed
}

export const PRWidget: React.FC<WidgetProps> = ({
  size,
  theme,
  config,
  onConfigChange,
  refreshInterval,
  onRefresh,
  isEinkMode
}) => {
  const [prs, setPRs] = useState<PRWithStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const widgetConfig = config as PRWidgetConfig

  const handlePRClick = (pr: PRWithStatus) => {
    const github = new GitHubService(widgetConfig.token)
    github.openPRInBrowser(widgetConfig.owner, widgetConfig.repo, pr.number)
  }

  const dismissPR = (prNumber: number) => {
    console.log(`[PRWidget] Dismissing PR #${prNumber}`)
    const dismissedPRs = widgetConfig.dismissedPRs || []
    console.log(`[PRWidget] Current dismissed PRs:`, dismissedPRs)

    if (!dismissedPRs.includes(prNumber)) {
      const updatedConfig = {
        ...widgetConfig,
        dismissedPRs: [...dismissedPRs, prNumber]
      }
      console.log(`[PRWidget] Updated config:`, updatedConfig)
      onConfigChange(updatedConfig)
    } else {
      console.log(`[PRWidget] PR #${prNumber} already dismissed`)
    }
  }

  const restorePR = (prNumber: number) => {
    const dismissedPRs = widgetConfig.dismissedPRs || []
    const updatedConfig = {
      ...widgetConfig,
      dismissedPRs: dismissedPRs.filter(num => num !== prNumber)
    }
    onConfigChange(updatedConfig)
  }

  const fetchPRs = async () => {
    if (!widgetConfig.token || !widgetConfig.owner || !widgetConfig.repo) {
      setError('Please configure the widget with your GitHub token and repository')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const github = new GitHubService(widgetConfig.token)
      const prs = await github.fetchOpenPRs(widgetConfig.owner, widgetConfig.repo)

      // Filter out dismissed PRs
      const dismissedPRs = widgetConfig.dismissedPRs || []
      const filteredPRs = prs.filter(pr => !dismissedPRs.includes(pr.number))

      // Limit PRs based on config
      const limitedPRs = filteredPRs.slice(0, widgetConfig.maxPRs || 10)

      // Fetch additional details for each PR (only for larger sizes)
      if (size !== 'small') {
        const prsWithDetails = await Promise.all(
          limitedPRs.map(async (pr) => {
            const [checks, reviews] = await Promise.all([
              github.fetchPRChecks(widgetConfig.owner, widgetConfig.repo, pr.number),
              github.fetchPRReviews(widgetConfig.owner, widgetConfig.repo, pr.number)
            ])
            return { ...pr, checks, reviews }
          })
        )
        setPRs(prsWithDetails)
      } else {
        setPRs(limitedPRs)
      }

      if (onRefresh) onRefresh()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPRs()
  }, [widgetConfig.token, widgetConfig.owner, widgetConfig.repo])

  const getCheckStatus = (checks?: PRCheck[]) => {
    if (!checks || checks.length === 0) return null

    const hasFailure = checks.some(c => c.conclusion === 'failure')
    const hasPending = checks.some(c => c.status !== 'completed')

    if (hasFailure) return { icon: '❌', color: theme.colors.error }
    if (hasPending) return { icon: '⏳', color: theme.colors.warning }
    return { icon: '✅', color: theme.colors.success }
  }

  const getReviewStatus = (reviews?: ReviewStatus[]) => {
    if (!reviews || reviews.length === 0) return null

    const hasApproval = reviews.some(r => r.state === 'APPROVED')
    const hasChangesRequested = reviews.some(r => r.state === 'CHANGES_REQUESTED')

    if (hasChangesRequested) return { icon: '🔄', color: theme.colors.warning }
    if (hasApproval) return { icon: '✓', color: theme.colors.success }
    return null
  }

  const getMergeStatus = (pr: PRWithStatus) => {
    const { mergeable_state, draft, checks, reviews } = pr

    // Draft PRs are never ready to merge
    if (draft) {
      return { status: 'draft', icon: '📝', color: theme.colors.textSecondary, text: 'Draft' }
    }

    // Check mergeable state first
    if (mergeable_state === 'dirty' || mergeable_state === 'blocked') {
      return { status: 'blocked', icon: '🚫', color: theme.colors.error, text: 'Blocked' }
    }

    if (mergeable_state === 'unstable') {
      return { status: 'unstable', icon: '⚠️', color: theme.colors.warning, text: 'Unstable' }
    }

    // Check CI status
    const checkStatus = getCheckStatus(checks)
    if (checkStatus?.icon === '❌') {
      return { status: 'failed', icon: '❌', color: theme.colors.error, text: 'CI Failed' }
    }

    if (checkStatus?.icon === '⏳') {
      return { status: 'pending', icon: '⏳', color: theme.colors.warning, text: 'CI Running' }
    }

    // Check review status
    const reviewStatus = getReviewStatus(reviews)
    if (reviewStatus?.icon === '🔄') {
      return { status: 'changes-requested', icon: '🔄', color: theme.colors.warning, text: 'Changes Requested' }
    }

    // If we have approvals and CI is passing, it's ready
    if (reviewStatus?.icon === '✓' && checkStatus?.icon === '✅') {
      return { status: 'ready', icon: '✅', color: theme.colors.success, text: 'Ready to Merge' }
    }

    // If CI is passing but no reviews, show as pending review
    if (checkStatus?.icon === '✅' && (!reviews || reviews.length === 0)) {
      return { status: 'no-reviews', icon: '⏸️', color: theme.colors.warning, text: 'Needs Review' }
    }

    // If no CI data but has reviews, show review status
    if (reviewStatus) {
      return { status: 'review-only', icon: reviewStatus.icon, color: reviewStatus.color, text: reviewStatus.icon === '✓' ? 'Approved' : 'Review Pending' }
    }

    // If no CI and no reviews, show as open
    if (!checks || checks.length === 0) {
      return { status: 'open', icon: '📋', color: theme.colors.info, text: 'Open' }
    }

    // Fallback - should rarely happen
    return { status: 'unknown', icon: '❓', color: theme.colors.textSecondary, text: 'Unknown' }
  }

  const formatDate = (dateString: string, showTime = false) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffMinutes = Math.floor(diffMs / (1000 * 60))

    if (showTime) {
      if (diffMinutes < 60) return `${diffMinutes}m ago`
      if (diffHours < 24) return `${diffHours}h ago`
    }

    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
  }

  const renderSmall = () => {
    const readyCount = prs.filter(pr => getMergeStatus(pr).status === 'ready').length
    const draftCount = prs.filter(pr => pr.draft).length

    return (
      <div style={styles.small}>
        <div style={{ ...styles.statRow, color: theme.colors.text }}>
          <span style={{ fontSize: '2rem', fontWeight: 'bold' }}>{prs.length}</span>
          <span style={{ fontSize: theme.fontSize.sm, color: theme.colors.textSecondary }}>Open PRs</span>
        </div>
        {prs.length > 0 && (
          <div style={{ marginTop: theme.spacing.sm, fontSize: theme.fontSize.xs, color: theme.colors.textSecondary }}>
            <div>Latest: #{prs[0].number}</div>
            {readyCount > 0 && (
              <div style={{ color: theme.colors.success, marginTop: '0.25rem' }}>
                ✅ {readyCount} ready to merge
              </div>
            )}
            {draftCount > 0 && (
              <div style={{ color: theme.colors.textSecondary, marginTop: '0.25rem' }}>
                📝 {draftCount} drafts
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  const renderMedium = () => (
    <div style={styles.medium}>
      <div style={styles.prList}>
        {prs.slice(0, 5).map(pr => (
          <div
            key={pr.id}
            style={{
              ...styles.prItem,
              borderColor: theme.colors.border,
              backgroundColor: 'transparent'
            }}
            onClick={() => handlePRClick(pr)}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.surface
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
            }}
            title="Click to open PR in browser"
          >
            <div style={styles.prHeader}>
              <span style={{ ...styles.prNumber, color: theme.colors.primary }}>#{pr.number}</span>
              <span style={{ ...styles.prTitle, color: theme.colors.text }}>{pr.title}</span>
            </div>
            <div style={styles.prMeta}>
              <div style={styles.prMetaLeft}>
                <span style={{ color: theme.colors.textSecondary, fontSize: theme.fontSize.xs }}>
                  {pr.user.login} • {formatDate(pr.created_at)}
                </span>
                {(() => {
                  const createdDate = new Date(pr.created_at)
                  const updatedDate = new Date(pr.updated_at)
                  const isRecentlyUpdated = updatedDate.getTime() - createdDate.getTime() > 60000 // More than 1 minute difference

                  return isRecentlyUpdated ? (
                    <span style={{ color: theme.colors.textSecondary, fontSize: theme.fontSize.xs, marginLeft: theme.spacing.sm }}>
                      Updated {formatDate(pr.updated_at, true)}
                    </span>
                  ) : null
                })()}
              </div>
              <div style={styles.statusIcons}>
                {(() => {
                  const mergeStatus = getMergeStatus(pr)
                  return (
                    <span
                      style={{
                        color: mergeStatus.color,
                        fontSize: theme.fontSize.xs,
                        fontWeight: '500'
                      }}
                      title={mergeStatus.text}
                    >
                      {mergeStatus.icon} {mergeStatus.text}
                    </span>
                  )
                })()}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    dismissPR(pr.number)
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = theme.colors.error
                    e.currentTarget.style.backgroundColor = theme.colors.error + '20'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = theme.colors.textSecondary
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                  style={{
                    ...styles.dismissButtonSubtle,
                    color: theme.colors.textSecondary,
                    marginLeft: theme.spacing.sm
                  }}
                  title="Dismiss PR"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const renderLarge = () => (
    <div style={styles.large}>
      <div style={styles.prList}>
        {prs.map(pr => (
          <div
            key={pr.id}
            style={{
              ...styles.prItemLarge,
              borderColor: theme.colors.border,
              backgroundColor: 'transparent'
            }}
            onClick={() => handlePRClick(pr)}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.surface
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.boxShadow = 'none'
            }}
            title="Click to open PR in browser"
          >
            <div style={styles.prHeaderLarge}>
              <div style={styles.prMainInfo}>
                {widgetConfig.showAvatars && !isEinkMode && (
                  <img
                    src={pr.user.avatar_url}
                    alt={pr.user.login}
                    style={styles.avatar}
                  />
                )}
                <div>
                  <div style={styles.prTitleRow}>
                    <span style={{ ...styles.prNumber, color: theme.colors.primary }}>#{pr.number}</span>
                    <span style={{ ...styles.prTitle, color: theme.colors.text }}>{pr.title}</span>
                  </div>
                  <div style={{ color: theme.colors.textSecondary, fontSize: theme.fontSize.sm }}>
                    {pr.user.login} wants to merge {pr.head.ref} into {pr.base.ref}
                  </div>
                </div>
              </div>
              <div style={styles.prStatus}>
                {(() => {
                  const mergeStatus = getMergeStatus(pr)
                  return (
                    <div style={{ color: mergeStatus.color, fontWeight: '500', marginBottom: '0.25rem' }}>
                      {mergeStatus.icon} {mergeStatus.text}
                    </div>
                  )
                })()}
                {(() => {
                  const createdDate = new Date(pr.created_at)
                  const updatedDate = new Date(pr.updated_at)
                  const isRecentlyUpdated = updatedDate.getTime() - createdDate.getTime() > 60000 // More than 1 minute difference

                  return isRecentlyUpdated ? (
                    <div style={{ color: theme.colors.textSecondary, fontSize: theme.fontSize.sm }}>
                      Updated {formatDate(pr.updated_at, true)}
                    </div>
                  ) : (
                    <div style={{ color: theme.colors.textSecondary, fontSize: theme.fontSize.sm }}>
                      Created {formatDate(pr.created_at)}
                    </div>
                  )
                })()}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    dismissPR(pr.number)
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = theme.colors.error
                    e.currentTarget.style.backgroundColor = theme.colors.error + '20'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = theme.colors.textSecondary
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                  style={{
                    ...styles.dismissButtonSubtle,
                    color: theme.colors.textSecondary,
                    marginTop: theme.spacing.sm
                  }}
                  title="Dismiss PR"
                >
                  × Dismiss
                </button>
              </div>
            </div>
            {widgetConfig.showLabels && pr.labels.length > 0 && (
              <div style={styles.labels}>
                {pr.labels.map(label => (
                  <span
                    key={label.name}
                    style={{
                      ...styles.label,
                      backgroundColor: isEinkMode ? theme.colors.border : `#${label.color}`,
                      color: isEinkMode ? theme.colors.text : '#fff'
                    }}
                  >
                    {label.name}
                  </span>
                ))}
              </div>
            )}
            <div style={{ ...styles.prFooter, color: theme.colors.textSecondary }}>
              {pr.draft && <span style={styles.draft}>Draft</span>}
              <span>{formatDate(pr.created_at)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  if (loading) {
    return (
      <div style={{ ...styles.centered, color: theme.colors.textSecondary }}>
        Loading PRs...
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ ...styles.centered, color: theme.colors.error }}>
        <div>{error}</div>
        <button
          onClick={fetchPRs}
          style={{ ...styles.retryButton, backgroundColor: theme.colors.primary }}
        >
          Retry
        </button>
      </div>
    )
  }

  const content = () => {
    switch (size) {
      case 'small':
        return renderSmall()
      case 'medium':
      case 'full-width':
        return renderMedium()
      default:
        return renderLarge()
    }
  }

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'auto' }}>
      {content()}
    </div>
  )
}

const styles = {
  centered: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: '1rem'
  },
  small: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center' as const
  },
  medium: {
    padding: '0.5rem'
  },
  large: {
    padding: '1rem'
  },
  statRow: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.25rem'
  },
  prList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem'
  },
  prItem: {
    padding: '0.5rem',
    borderBottom: '1px solid',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    borderRadius: '0.25rem'
  },
  prItemLarge: {
    padding: '1rem',
    border: '1px solid',
    borderRadius: '0.5rem',
    marginBottom: '0.5rem',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease, box-shadow 0.2s ease'
  },
  prHeader: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'baseline'
  },
  prHeaderLarge: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.5rem'
  },
  prMainInfo: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'flex-start',
    flex: 1
  },
  prTitleRow: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'baseline',
    marginBottom: '0.25rem'
  },
  prNumber: {
    fontWeight: 'bold',
    fontSize: '0.875rem'
  },
  prTitle: {
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const
  },
  prMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '0.25rem'
  },
  prMetaLeft: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.125rem'
  },
  prStatus: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.25rem',
    alignItems: 'flex-end',
    fontSize: '0.875rem'
  },
  prFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.75rem',
    marginTop: '0.5rem'
  },
  statusIcons: {
    display: 'flex',
    alignItems: 'center'
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    flexShrink: 0
  },
  labels: {
    display: 'flex',
    gap: '0.25rem',
    flexWrap: 'wrap' as const,
    marginTop: '0.5rem'
  },
  label: {
    padding: '0.125rem 0.5rem',
    borderRadius: '1rem',
    fontSize: '0.75rem',
    fontWeight: '500'
  },
  draft: {
    padding: '0.125rem 0.5rem',
    border: '1px solid',
    borderRadius: '0.25rem',
    fontSize: '0.75rem'
  },
  retryButton: {
    padding: '0.5rem 1rem',
    color: 'white',
    border: 'none',
    borderRadius: '0.25rem',
    cursor: 'pointer'
  },
  dismissButton: {
    padding: '0.25rem 0.5rem',
    border: 'none',
    borderRadius: '0.25rem',
    cursor: 'pointer',
    fontSize: '0.75rem',
    fontWeight: '500',
    transition: 'opacity 0.2s ease'
  },
  dismissButtonSubtle: {
    padding: '0.125rem 0.25rem',
    border: 'none',
    borderRadius: '0.125rem',
    cursor: 'pointer',
    fontSize: '0.75rem',
    fontWeight: '400',
    backgroundColor: 'transparent',
    transition: 'opacity 0.2s ease, color 0.2s ease'
  }
}
