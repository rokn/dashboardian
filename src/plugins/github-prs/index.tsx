import type { WidgetPlugin } from '../../renderer/types'
import { PRWidget } from './PRWidget'

export const githubPRsPlugin: WidgetPlugin = {
  id: 'github-prs',
  name: 'GitHub Pull Requests',
  version: '1.0.0',
  description: 'Display open pull requests from a GitHub repository with their status checks and reviews',
  author: 'Dashboardian',
  supportedSizes: ['small', 'medium', 'large', 'full-width', 'full-height', 'full-screen'],
  defaultSize: 'medium',
  component: PRWidget,
  configSchema: {
    type: 'object',
    properties: {
      token: {
        type: 'string',
        title: 'GitHub Personal Access Token',
        description: 'Your GitHub PAT with repo scope. Create one at https://github.com/settings/tokens',
        default: ''
      },
      owner: {
        type: 'string',
        title: 'Repository Owner',
        description: 'GitHub username or organization name',
        default: ''
      },
      repo: {
        type: 'string',
        title: 'Repository Name',
        description: 'Name of the repository (without owner)',
        default: ''
      },
      showAvatars: {
        type: 'boolean',
        title: 'Show User Avatars',
        description: 'Display avatar images (disable for e-ink displays)',
        default: true
      },
      showLabels: {
        type: 'boolean',
        title: 'Show PR Labels',
        description: 'Display labels on pull requests',
        default: true
      },
      maxPRs: {
        type: 'number',
        title: 'Maximum PRs to Display',
        description: 'Limit the number of PRs shown',
        default: 10,
        minimum: 1,
        maximum: 50
      }
    },
    required: ['token', 'owner', 'repo']
  },
  defaultConfig: {
    token: '',
    owner: '',
    repo: '',
    showAvatars: true,
    showLabels: true,
    maxPRs: 10,
    dismissedPRs: []
  }
}
