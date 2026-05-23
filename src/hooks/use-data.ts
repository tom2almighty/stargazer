import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getAllAiMeta,
  getAllRepoTags,
  getAllRepos,
  getAllTags,
} from '@/lib/db'

export const KEYS = {
  repos: ['repos'] as const,
  aiMeta: ['aiMeta'] as const,
  tags: ['tags'] as const,
  repoTags: ['repoTags'] as const,
}

export function useRepos() {
  return useQuery({ queryKey: KEYS.repos, queryFn: getAllRepos })
}

export function useAiMeta() {
  return useQuery({ queryKey: KEYS.aiMeta, queryFn: getAllAiMeta })
}

export function useTags() {
  return useQuery({ queryKey: KEYS.tags, queryFn: getAllTags })
}

export function useRepoTags() {
  return useQuery({ queryKey: KEYS.repoTags, queryFn: getAllRepoTags })
}

export function useRefreshOnExternal() {
  const qc = useQueryClient()
  useEffect(() => {
    function handler() {
      void qc.invalidateQueries({ queryKey: KEYS.repos })
      void qc.invalidateQueries({ queryKey: KEYS.aiMeta })
      void qc.invalidateQueries({ queryKey: KEYS.tags })
      void qc.invalidateQueries({ queryKey: KEYS.repoTags })
    }
    window.addEventListener('stargazer:refresh-repos', handler)
    return () => window.removeEventListener('stargazer:refresh-repos', handler)
  }, [qc])
}
