export interface AiMeta {
  repoId: number
  summary: string | null
  model: string
  generatedAt: string
  manualOverride: boolean
}

export interface AiBatchProgress {
  total: number
  done: number
  succeeded: number
  failed: number
  running: boolean
  currentRepo?: string
  errors: Array<{ repoId: number; fullName: string; message: string }>
}
