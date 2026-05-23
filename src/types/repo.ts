export interface StarredRepo {
  id: number
  fullName: string
  name: string
  owner: string
  ownerAvatarUrl: string | null
  description: string | null
  htmlUrl: string
  language: string | null
  topics: string[]
  stargazersCount: number
  forksCount: number
  openIssuesCount: number
  pushedAt: string
  starredAt: string
  archived: boolean
  fork: boolean
  homepage: string | null
  defaultBranch: string
  license: string | null
}

export type RepoSortKey =
  | 'starredAt'
  | 'pushedAt'
  | 'stargazersCount'
  | 'name'

export type SortDirection = 'asc' | 'desc'

export type ViewMode = 'grid' | 'list'

export type TimeRange = 'all' | 'week' | 'month' | 'year'

export interface RepoFilters {
  query: string
  languages: string[]
  tagIds: string[]
  starsMin?: number
  starsMax?: number
  pushedWithin: TimeRange
  archived: 'any' | 'yes' | 'no'
  sortBy: RepoSortKey
  sortDir: SortDirection
}

export const DEFAULT_FILTERS: RepoFilters = {
  query: '',
  languages: [],
  tagIds: [],
  starsMin: undefined,
  starsMax: undefined,
  pushedWithin: 'all',
  archived: 'any',
  sortBy: 'starredAt',
  sortDir: 'desc',
}
