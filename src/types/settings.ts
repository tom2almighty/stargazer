import type { ViewMode } from './repo'

export interface GithubSettings {
  pat: string
}

export type AiFormat = 'openai' | 'anthropic'

export interface AiSettings {
  format: AiFormat
  baseUrl: string
  apiKey: string
  model: string
  extraHeaders?: Record<string, string>
  concurrency: number
  systemPrompt: string
  generateSummary: boolean
}

export interface UiSettings {
  view: ViewMode
  cardCols: 1 | 2 | 3 | 4
  pageSize: number
}

export interface Settings {
  github: GithubSettings
  ai: AiSettings
  ui: UiSettings
  locale: 'zh' | 'en'
}
