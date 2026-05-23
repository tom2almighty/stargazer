import { Octokit } from '@octokit/rest'
import type { StarredRepo } from '@/types/repo'
import { REPOS_PER_PAGE } from './constants'

let octokitInstance: Octokit | null = null
let octokitToken: string | null = null

export function getOctokit(pat: string): Octokit {
  if (!pat) throw new Error('GitHub PAT is required')
  if (octokitInstance && octokitToken === pat) return octokitInstance
  octokitInstance = new Octokit({
    auth: pat,
    userAgent: 'stargazer-app/1.0',
    request: {
      // GitHub API sometimes needs custom UA
    },
  })
  octokitToken = pat
  return octokitInstance
}

export interface GithubUser {
  login: string
  name: string | null
  avatarUrl: string
  publicRepos: number
}

export async function fetchAuthenticatedUser(pat: string): Promise<GithubUser> {
  const octokit = getOctokit(pat)
  const { data } = await octokit.users.getAuthenticated()
  return {
    login: data.login,
    name: data.name ?? null,
    avatarUrl: data.avatar_url,
    publicRepos: data.public_repos,
  }
}

type StarredEntry = {
  starred_at?: string
  repo?: unknown
} & Record<string, unknown>

interface RawRepo {
  id: number
  full_name: string
  name: string
  owner: { login: string; avatar_url: string }
  description: string | null
  html_url: string
  language: string | null
  topics?: string[]
  stargazers_count: number
  forks_count: number
  open_issues_count: number
  pushed_at: string | null
  archived: boolean
  fork: boolean
  homepage: string | null
  default_branch: string
  license: { spdx_id?: string; name?: string } | null
}

function mapRepo(raw: RawRepo, starredAt: string): StarredRepo {
  return {
    id: raw.id,
    fullName: raw.full_name,
    name: raw.name,
    owner: raw.owner.login,
    ownerAvatarUrl: raw.owner.avatar_url ?? null,
    description: raw.description,
    htmlUrl: raw.html_url,
    language: raw.language,
    topics: raw.topics ?? [],
    stargazersCount: raw.stargazers_count,
    forksCount: raw.forks_count,
    openIssuesCount: raw.open_issues_count,
    pushedAt: raw.pushed_at ?? new Date(0).toISOString(),
    starredAt,
    archived: raw.archived,
    fork: raw.fork,
    homepage: raw.homepage,
    defaultBranch: raw.default_branch,
    license: raw.license?.spdx_id ?? raw.license?.name ?? null,
  }
}

export interface FetchProgress {
  fetched: number
  page: number
}

export async function fetchStarredRepos(
  pat: string,
  onProgress?: (p: FetchProgress) => void,
  signal?: AbortSignal,
): Promise<StarredRepo[]> {
  const octokit = getOctokit(pat)
  const all: StarredRepo[] = []
  let page = 1

  while (true) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    const response = await octokit.request('GET /user/starred', {
      per_page: REPOS_PER_PAGE,
      page,
      headers: {
        accept: 'application/vnd.github.star+json',
      },
      request: { signal },
    })
    const data = response.data as unknown as StarredEntry[]
    if (!Array.isArray(data) || data.length === 0) break
    for (const entry of data) {
      const raw = entry.repo as RawRepo | undefined
      const starredAt =
        (entry.starred_at as string | undefined) ?? new Date().toISOString()
      if (raw && typeof raw.id === 'number') {
        all.push(mapRepo(raw, starredAt))
      }
    }
    onProgress?.({ fetched: all.length, page })
    if (data.length < REPOS_PER_PAGE) break
    page += 1
  }

  return all
}

export function maskToken(token: string): string {
  if (!token) return ''
  if (token.length <= 8) return '*'.repeat(token.length)
  return token.slice(0, 4) + '…' + token.slice(-4)
}
