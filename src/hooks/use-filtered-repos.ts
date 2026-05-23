import { useMemo } from 'react'
import type { StarredRepo, RepoFilters } from '@/types/repo'
import type { AiMeta } from '@/types/ai'
import type { RepoTag } from '@/types/tag'

function timeRangeStart(range: RepoFilters['pushedWithin']): number | null {
  const now = Date.now()
  switch (range) {
    case 'week':
      return now - 7 * 86400 * 1000
    case 'month':
      return now - 30 * 86400 * 1000
    case 'year':
      return now - 365 * 86400 * 1000
    default:
      return null
  }
}

export interface EnrichedRepo extends StarredRepo {
  summary: string | null
  tagIds: string[]
  manualOverride: boolean
  hasAiMeta: boolean
}

export function enrichRepos(
  repos: StarredRepo[],
  aiMeta: AiMeta[],
  repoTags: RepoTag[],
): EnrichedRepo[] {
  const aiMap = new Map<number, AiMeta>(aiMeta.map((m) => [m.repoId, m]))
  const tagMap = new Map<number, string[]>()
  for (const rt of repoTags) {
    const arr = tagMap.get(rt.repoId)
    if (arr) arr.push(rt.tagId)
    else tagMap.set(rt.repoId, [rt.tagId])
  }
  return repos.map((r) => {
    const meta = aiMap.get(r.id)
    return {
      ...r,
      summary: meta?.summary ?? null,
      manualOverride: meta?.manualOverride ?? false,
      hasAiMeta: Boolean(meta),
      tagIds: tagMap.get(r.id) ?? [],
    }
  })
}

export function useFilteredRepos(
  repos: EnrichedRepo[],
  filters: RepoFilters,
) {
  return useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const pushedAfter = timeRangeStart(filters.pushedWithin)
    const filtered = repos.filter((r) => {
      if (q) {
        const haystack = `${r.fullName} ${r.description ?? ''} ${r.summary ?? ''} ${r.topics.join(' ')}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      if (filters.languages.length > 0) {
        if (!r.language || !filters.languages.includes(r.language)) return false
      }
      if (filters.tagIds.length > 0) {
        if (!filters.tagIds.every((tid) => r.tagIds.includes(tid))) return false
      }
      if (filters.starsMin !== undefined && r.stargazersCount < filters.starsMin)
        return false
      if (filters.starsMax !== undefined && r.stargazersCount > filters.starsMax)
        return false
      if (pushedAfter !== null) {
        const t = new Date(r.pushedAt).getTime()
        if (!Number.isFinite(t) || t < pushedAfter) return false
      }
      if (filters.archived === 'yes' && !r.archived) return false
      if (filters.archived === 'no' && r.archived) return false
      return true
    })

    const dir = filters.sortDir === 'asc' ? 1 : -1
    const key = filters.sortBy
    filtered.sort((a, b) => {
      let av: number | string
      let bv: number | string
      switch (key) {
        case 'starredAt':
          av = new Date(a.starredAt).getTime()
          bv = new Date(b.starredAt).getTime()
          break
        case 'pushedAt':
          av = new Date(a.pushedAt).getTime()
          bv = new Date(b.pushedAt).getTime()
          break
        case 'stargazersCount':
          av = a.stargazersCount
          bv = b.stargazersCount
          break
        case 'name':
          av = a.fullName.toLowerCase()
          bv = b.fullName.toLowerCase()
          break
      }
      if (av < bv) return -1 * dir
      if (av > bv) return 1 * dir
      return 0
    })

    return filtered
  }, [repos, filters])
}

export function aggregateLanguages(
  repos: EnrichedRepo[],
): Array<{ name: string; count: number }> {
  const map = new Map<string, number>()
  for (const r of repos) {
    if (!r.language) continue
    map.set(r.language, (map.get(r.language) ?? 0) + 1)
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
}

export function aggregateTagsUsage(
  repos: EnrichedRepo[],
): Map<string, number> {
  const map = new Map<string, number>()
  for (const r of repos) {
    for (const id of r.tagIds) {
      map.set(id, (map.get(id) ?? 0) + 1)
    }
  }
  return map
}
