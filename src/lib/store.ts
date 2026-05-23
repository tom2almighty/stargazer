import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Settings } from '@/types/settings'
import type { RepoFilters } from '@/types/repo'
import type { AiBatchProgress } from '@/types/ai'
import { DEFAULT_SETTINGS, FILTERS_STORAGE_KEY, STORAGE_KEY } from './constants'
import { DEFAULT_FILTERS } from '@/types/repo'

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlainObject(override)) return base
  if (!isPlainObject(base)) return override as T
  const out: Record<string, unknown> = { ...base }
  for (const key of Object.keys(override)) {
    const a = (base as Record<string, unknown>)[key]
    const b = override[key]
    if (isPlainObject(a) && isPlainObject(b)) {
      out[key] = deepMerge(a, b)
    } else if (b !== undefined) {
      out[key] = b
    }
  }
  return out as T
}

interface SettingsState {
  settings: Settings
  setSettings: (settings: Settings) => void
  patchSettings: (patch: Partial<Settings>) => void
  patchAi: (patch: Partial<Settings['ai']>) => void
  patchUi: (patch: Partial<Settings['ui']>) => void
}

export const useSettings = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      setSettings: (settings) => set({ settings }),
      patchSettings: (patch) =>
        set({ settings: { ...get().settings, ...patch } }),
      patchAi: (patch) =>
        set({
          settings: { ...get().settings, ai: { ...get().settings.ai, ...patch } },
        }),
      patchUi: (patch) =>
        set({
          settings: { ...get().settings, ui: { ...get().settings.ui, ...patch } },
        }),
    }),
    {
      name: STORAGE_KEY,
      version: 2,
      partialize: (state) => ({ settings: state.settings }),
      merge: (persisted, current) => {
        const incoming =
          isPlainObject(persisted) && isPlainObject(persisted.settings)
            ? (persisted.settings as Partial<Settings>)
            : {}
        return {
          ...current,
          settings: deepMerge(DEFAULT_SETTINGS, incoming),
        }
      },
    },
  ),
)

interface FiltersState {
  filters: RepoFilters
  setFilters: (filters: RepoFilters) => void
  patchFilters: (patch: Partial<RepoFilters>) => void
  resetFilters: () => void
}

export const useFiltersStore = create<FiltersState>()(
  persist(
    (set, get) => ({
      filters: DEFAULT_FILTERS,
      setFilters: (filters) => set({ filters }),
      patchFilters: (patch) => set({ filters: { ...get().filters, ...patch } }),
      resetFilters: () => set({ filters: DEFAULT_FILTERS }),
    }),
    { name: FILTERS_STORAGE_KEY },
  ),
)

export interface SyncProgress {
  status: 'idle' | 'running' | 'success' | 'error'
  fetched: number
  total: number | null
  error: string | null
  lastSyncedAt: string | null
}

interface SyncState {
  progress: SyncProgress
  setProgress: (p: Partial<SyncProgress>) => void
  reset: () => void
}

const INITIAL_SYNC: SyncProgress = {
  status: 'idle',
  fetched: 0,
  total: null,
  error: null,
  lastSyncedAt: null,
}

export const useSyncStore = create<SyncState>((set, get) => ({
  progress: INITIAL_SYNC,
  setProgress: (p) => set({ progress: { ...get().progress, ...p } }),
  reset: () => set({ progress: INITIAL_SYNC }),
}))

interface AiBatchState {
  progress: AiBatchProgress
  set: (p: Partial<AiBatchProgress>) => void
  reset: () => void
}

const INITIAL_AI: AiBatchProgress = {
  total: 0,
  done: 0,
  succeeded: 0,
  failed: 0,
  running: false,
  errors: [],
}

export const useAiBatchStore = create<AiBatchState>((set, get) => ({
  progress: INITIAL_AI,
  set: (p) => set({ progress: { ...get().progress, ...p } }),
  reset: () => set({ progress: INITIAL_AI }),
}))
