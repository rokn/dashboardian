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
      const response = await fetch(
        `${this.baseUrl}/repos/${owner}/${repo}/pulls?state=open&sort=updated&direction=desc`,
        { headers: this.headers }
      )

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Failed to fetch PRs:', error)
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

  async testConnection(owner: string, repo: string): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.baseUrl}/repos/${owner}/${repo}`,
        { headers: this.headers }
      )
      return response.ok
    } catch {
      return false
    }
  }
}
