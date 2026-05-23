import type { Settings } from '@/types/settings'

export const STORAGE_KEY = 'stargazer:settings'
export const THEME_STORAGE_KEY = 'stargazer:theme'
export const FILTERS_STORAGE_KEY = 'stargazer:filters'

export const DEFAULT_SYSTEM_PROMPT = `You are a tagging assistant for GitHub repositories.

You will receive a repository's metadata and a list of pre-existing tag names. Suggest tags for this repository.

Output strict JSON in this exact shape:
{"tags": ["..."], "summary": "..."}

Guidelines:
- Suggest 1 to 4 tags. Each tag should be short (1-3 words), lowercase or PascalCase, no spaces (use hyphens or PascalCase).
- Prefer existing tag names when they fit semantically. You may invent new tags when nothing existing fits, but don't invent unnecessarily.
- "summary" is one plain English sentence (<= 20 words) describing what the repository does. No marketing language.
- If the description is in another language, translate to English in the summary.
- Output JSON only — no markdown fences, no commentary.`

export const DEFAULT_SETTINGS: Settings = {
  github: {
    pat: '',
  },
  ai: {
    format: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini',
    extraHeaders: {},
    concurrency: 3,
    systemPrompt: DEFAULT_SYSTEM_PROMPT,
    generateSummary: true,
  },
  ui: {
    view: 'grid',
    cardCols: 3,
    pageSize: 60,
  },
  locale: 'zh',
}

export const PROVIDER_PRESETS = {
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    suggestedModels: [
      'gpt-4o-mini',
      'gpt-4o',
      'gpt-4.1-mini',
      'gpt-4.1',
      'o4-mini',
      'deepseek-chat',
      'deepseek-reasoner',
      'gemini-2.0-flash',
      'qwen2.5-72b-instruct',
    ],
  },
  anthropic: {
    baseUrl: 'https://api.anthropic.com/v1',
    suggestedModels: [
      'claude-haiku-4-5',
      'claude-sonnet-4-6',
      'claude-opus-4-7',
      'claude-3-5-haiku-latest',
      'claude-3-5-sonnet-latest',
    ],
  },
} as const

export const REPOS_PER_PAGE = 100
