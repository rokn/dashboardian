export interface GitHubPR {
  id: number
  number: number
  title: string
  user: {
    login: string
    avatar_url: string
  }
  state: string
  draft: boolean
  created_at: string
  updated_at: string
  html_url: string
  mergeable_state?: string
  labels: Array<{
    name: string
    color: string
  }>
  head: {
    ref: string
  }
  base: {
    ref: string
  }
}

export interface PRCheck {
  id: number
  name: string
  status: 'queued' | 'in_progress' | 'completed'
  conclusion: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out' | null
  started_at: string
  completed_at: string | null
}

export interface ReviewStatus {
  state: 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED' | 'COMMENTED' | 'DISMISSED'
  user: {
    login: string
    avatar_url: string
  }
}

export class GitHubService {
  private baseUrl = 'https://api.github.com'
  private headers: HeadersInit

  constructor(private token: string) {
    this.headers = {
      'Accept': 'application/vnd.github.v3+json',
      'Authorization': `token ${token}`,
    }
  }

  async fetchOpenPRs(owner: string, repo: string): Promise<GitHubPR[]> {
    try {
      const url = `${this.baseUrl}/repos/${owner}/${repo}/pulls?state=open&sort=updated&direction=desc`
      console.log(`[GitHubService] Fetching PRs from: ${url}`)

      const response = await fetch(url, { headers: this.headers })

      console.log(`[GitHubService] PRs response status: ${response.status} ${response.statusText}`)

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`[GitHubService] PRs API Error:`, errorText)
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}`)
      }

      const prs = await response.json()
      console.log(`[GitHubService] Fetched ${prs.length} PRs`)
      return prs
    } catch (error) {
      console.error('[GitHubService] Failed to fetch PRs:', error)
      throw error
    }
  }

  async fetchPRChecks(owner: string, repo: string, prNumber: number): Promise<PRCheck[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/repos/${owner}/${repo}/pulls/${prNumber}/checks`,
        { headers: this.headers }
      )

      if (!response.ok) {
        console.warn(`Failed to fetch checks for PR #${prNumber}`)
        return []
      }

      const data = await response.json()
      return data.check_runs || []
    } catch (error) {
      console.error('Failed to fetch PR checks:', error)
      return []
    }
  }

  async fetchPRReviews(owner: string, repo: string, prNumber: number): Promise<ReviewStatus[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/repos/${owner}/${repo}/pulls/${prNumber}/reviews`,
        { headers: this.headers }
      )

      if (!response.ok) {
        console.warn(`Failed to fetch reviews for PR #${prNumber}`)
        return []
      }

      const reviews = await response.json()

      // Get the latest review from each user
      const latestReviews = new Map<string, ReviewStatus>()
      for (const review of reviews) {
        if (review.state !== 'COMMENTED') {
          latestReviews.set(review.user.login, {
            state: review.state,
            user: review.user
          })
        }
      }

      return Array.from(latestReviews.values())
    } catch (error) {
      console.error('Failed to fetch PR reviews:', error)
      return []
    }
  }

  async testConnection(owner: string, repo: string): Promise<{ success: boolean; error?: string; details?: any }> {
    try {
      console.log(`[GitHubService] Testing connection to ${owner}/${repo}`)
      console.log(`[GitHubService] Using token: ${this.token ? `${this.token.substring(0, 8)}...` : 'NO TOKEN'}`)

      const url = `${this.baseUrl}/repos/${owner}/${repo}`
      console.log(`[GitHubService] Request URL: ${url}`)

      const response = await fetch(url, { headers: this.headers })

      console.log(`[GitHubService] Response status: ${response.status} ${response.statusText}`)
      console.log(`[GitHubService] Response headers:`, {
        'content-type': response.headers.get('content-type'),
        'x-ratelimit-remaining': response.headers.get('x-ratelimit-remaining'),
        'x-ratelimit-reset': response.headers.get('x-ratelimit-reset')
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`[GitHubService] API Error:`, errorText)

        let errorMessage = `HTTP ${response.status}: ${response.statusText}`

        try {
          const errorData = JSON.parse(errorText)
          console.error(`[GitHubService] Parsed error data:`, errorData)

          if (errorData.message) {
            errorMessage = errorData.message
          }

          return {
            success: false,
            error: errorMessage,
            details: {
              status: response.status,
              statusText: response.statusText,
              apiError: errorData,
              url,
              tokenPresent: !!this.token
            }
          }
        } catch (parseError) {
          console.error(`[GitHubService] Failed to parse error response:`, parseError)
          return {
            success: false,
            error: errorMessage,
            details: {
              status: response.status,
              statusText: response.statusText,
              rawError: errorText,
              url,
              tokenPresent: !!this.token
            }
          }
        }
      }

      const data = await response.json()
      console.log(`[GitHubService] Success! Repository data:`, {
        name: data.name,
        full_name: data.full_name,
        private: data.private,
        permissions: data.permissions
      })

      return {
        success: true,
        details: {
          repository: data.name,
          fullName: data.full_name,
          isPrivate: data.private,
          permissions: data.permissions
        }
      }
    } catch (error) {
      console.error(`[GitHubService] Network error:`, error)
      return {
        success: false,
        error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        details: {
          error: error instanceof Error ? error.message : String(error),
          url: `${this.baseUrl}/repos/${owner}/${repo}`,
          tokenPresent: !!this.token
        }
      }
    }
  }

  openPRInBrowser(owner: string, repo: string, prNumber: number): void {
    const url = `https://github.com/${owner}/${repo}/pull/${prNumber}`
    // Use Electron's shell API to open the URL in the default browser
    if (window.electronAPI?.openExternal) {
      window.electronAPI.openExternal(url)
    } else {
      // Fallback for web environments
      window.open(url, '_blank')
    }
  }
}
