import pLimit from 'p-limit'
import type { StarredRepo } from '@/types/repo'
import type { AiMeta } from '@/types/ai'
import type { AiFormat, AiSettings } from '@/types/settings'
import type { Tag } from '@/types/tag'

export interface ClassifyResult {
  tags: string[]
  summary: string | null
}

export interface AiTestResult {
  ok: boolean
  message: string
  durationMs?: number
}

export class AiError extends Error {
  status?: number
  retryAfterMs?: number
  constructor(message: string, opts?: { status?: number; retryAfterMs?: number }) {
    super(message)
    this.status = opts?.status
    this.retryAfterMs = opts?.retryAfterMs
  }
}

function joinUrl(base: string, path: string): string {
  const trimmed = base.replace(/\/+$/, '')
  return `${trimmed}${path.startsWith('/') ? '' : '/'}${path}`
}

function tryParseJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/, '')
    .trim()
  try {
    return JSON.parse(cleaned)
  } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1))
      } catch {
        return null
      }
    }
    return null
  }
}

function authHeaders(
  format: AiFormat,
  apiKey: string,
  extra?: Record<string, string>,
): Record<string, string> {
  const base: Record<string, string> = { 'content-type': 'application/json' }
  if (format === 'anthropic') {
    base['x-api-key'] = apiKey
    base['anthropic-version'] = '2023-06-01'
    base['anthropic-dangerous-direct-browser-access'] = 'true'
  } else {
    base['authorization'] = `Bearer ${apiKey}`
  }
  return { ...base, ...(extra ?? {}) }
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

async function callChat(
  settings: AiSettings,
  systemPrompt: string,
  userMessage: string,
  signal?: AbortSignal,
): Promise<string> {
  if (settings.format === 'anthropic') {
    return callAnthropic(settings, systemPrompt, userMessage, signal)
  }
  return callOpenAi(settings, systemPrompt, userMessage, signal)
}

async function callOpenAi(
  settings: AiSettings,
  systemPrompt: string,
  userMessage: string,
  signal?: AbortSignal,
): Promise<string> {
  const url = joinUrl(settings.baseUrl, '/chat/completions')
  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage },
  ]
  const body = JSON.stringify({
    model: settings.model,
    messages,
    temperature: 0.2,
    response_format: { type: 'json_object' },
  })

  const res = await safeFetch(url, {
    method: 'POST',
    headers: authHeaders('openai', settings.apiKey, settings.extraHeaders),
    body,
    signal,
  })

  if (!res.ok) throw await httpError(res)

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const content = data?.choices?.[0]?.message?.content
  if (!content) throw new AiError('Empty response from model')
  return content
}

async function callAnthropic(
  settings: AiSettings,
  systemPrompt: string,
  userMessage: string,
  signal?: AbortSignal,
): Promise<string> {
  const url = joinUrl(settings.baseUrl, '/messages')
  const messages: ChatMessage[] = [{ role: 'user', content: userMessage }]
  const body = JSON.stringify({
    model: settings.model,
    max_tokens: 1024,
    temperature: 0.2,
    system: systemPrompt,
    messages,
  })

  const res = await safeFetch(url, {
    method: 'POST',
    headers: authHeaders('anthropic', settings.apiKey, settings.extraHeaders),
    body,
    signal,
  })

  if (!res.ok) throw await httpError(res)

  const data = (await res.json()) as {
    content?: Array<{ type: string; text?: string }>
  }
  const text = (data.content ?? [])
    .filter((p) => p.type === 'text' && p.text)
    .map((p) => p.text!)
    .join('')
  if (!text) throw new AiError('Empty response from model')
  return text
}

async function safeFetch(
  url: string,
  init: RequestInit,
): Promise<Response> {
  try {
    return await fetch(url, init)
  } catch (e) {
    throw new AiError((e as Error).message || 'Network error')
  }
}

async function httpError(res: Response): Promise<AiError> {
  const text = await res.text().catch(() => '')
  let msg = `HTTP ${res.status}`
  try {
    const j = JSON.parse(text) as {
      error?: { message?: string } | string
    }
    const inner =
      typeof j.error === 'string' ? j.error : j.error?.message
    if (inner) msg += `: ${inner}`
    else if (text) msg += `: ${text.slice(0, 200)}`
  } catch {
    if (text) msg += `: ${text.slice(0, 200)}`
  }
  const retryAfter = res.headers.get('retry-after')
  const retryAfterMs = retryAfter
    ? Number.isFinite(Number(retryAfter))
      ? Number(retryAfter) * 1000
      : Math.max(0, new Date(retryAfter).getTime() - Date.now())
    : undefined
  return new AiError(msg, { status: res.status, retryAfterMs })
}

export async function testAiConnection(
  settings: AiSettings,
): Promise<AiTestResult> {
  const start = performance.now()
  try {
    const reply = await callChat(
      settings,
      'Respond with exactly: {"ok": true}',
      'ping',
    )
    return {
      ok: true,
      message: reply.slice(0, 200),
      durationMs: Math.round(performance.now() - start),
    }
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : String(e),
    }
  }
}

export interface FetchedModel {
  id: string
}

export async function fetchModels(
  settings: AiSettings,
): Promise<FetchedModel[]> {
  const url = joinUrl(settings.baseUrl, '/models')
  const res = await safeFetch(url, {
    method: 'GET',
    headers: authHeaders(settings.format, settings.apiKey, settings.extraHeaders),
  })
  if (!res.ok) throw await httpError(res)
  const data = (await res.json()) as {
    data?: Array<{ id?: string; name?: string }>
    models?: Array<{ id?: string; name?: string }>
  }
  const list = data.data ?? data.models ?? []
  const ids = list
    .map((m) => m.id ?? m.name ?? '')
    .filter((id): id is string => Boolean(id))
  // dedup + sort
  return Array.from(new Set(ids))
    .sort((a, b) => a.localeCompare(b))
    .map((id) => ({ id }))
}

function buildUserPrompt(
  repo: StarredRepo,
  existingTags: Tag[],
  withSummary: boolean,
): string {
  const lines: string[] = []
  if (existingTags.length > 0) {
    lines.push(
      `Existing tags: ${existingTags.map((t) => t.name).join(', ')}`,
    )
  } else {
    lines.push('No existing tags yet.')
  }
  lines.push('')
  lines.push('Repository:')
  lines.push(`- full_name: ${repo.fullName}`)
  if (repo.description) lines.push(`- description: ${repo.description}`)
  if (repo.language) lines.push(`- primary_language: ${repo.language}`)
  if (repo.topics.length > 0)
    lines.push(`- topics: ${repo.topics.join(', ')}`)
  if (repo.homepage) lines.push(`- homepage: ${repo.homepage}`)
  lines.push(`- stars: ${repo.stargazersCount}`)
  if (repo.archived) lines.push(`- archived: true`)
  if (repo.fork) lines.push(`- fork: true`)
  lines.push('')
  if (withSummary) {
    lines.push(
      'Respond with JSON: {"tags": ["..."], "summary": "..."}.',
    )
  } else {
    lines.push('Respond with JSON: {"tags": ["..."], "summary": null}.')
  }
  return lines.join('\n')
}

function normalizeTagName(name: string): string {
  return name.trim().replace(/^[#@]/, '').slice(0, 32)
}

async function classifyOne(
  settings: AiSettings,
  repo: StarredRepo,
  existingTags: Tag[],
  signal?: AbortSignal,
): Promise<ClassifyResult> {
  const userMessage = buildUserPrompt(
    repo,
    existingTags,
    settings.generateSummary,
  )
  const reply = await callChat(
    settings,
    settings.systemPrompt,
    userMessage,
    signal,
  )
  const parsed = tryParseJson(reply) as
    | { tags?: unknown; summary?: unknown }
    | null
  if (!parsed) throw new AiError('Invalid JSON in model response')

  let tags: string[] = []
  if (Array.isArray(parsed.tags)) {
    tags = parsed.tags
      .filter((t): t is string => typeof t === 'string')
      .map(normalizeTagName)
      .filter((t) => t.length > 0)
      .slice(0, 6)
  }
  // dedupe case-insensitively, prefer existing tag casing when matched
  const existingByLower = new Map(
    existingTags.map((t) => [t.name.toLowerCase(), t.name] as const),
  )
  const seen = new Set<string>()
  tags = tags
    .map((t) => existingByLower.get(t.toLowerCase()) ?? t)
    .filter((t) => {
      const key = t.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })

  const summary =
    settings.generateSummary && typeof parsed.summary === 'string'
      ? parsed.summary.trim() || null
      : null

  return { tags, summary }
}

export interface BatchOptions {
  settings: AiSettings
  existingTags: Tag[]
  repos: StarredRepo[]
  onItem?: (
    item:
      | {
          status: 'success'
          repo: StarredRepo
          result: ClassifyResult
          meta: AiMeta
        }
      | { status: 'error'; repo: StarredRepo; error: string }
      | { status: 'start'; repo: StarredRepo },
  ) => void
  signal?: AbortSignal
  maxRetries?: number
}

export async function batchClassify(opts: BatchOptions) {
  const limit = pLimit(Math.max(1, Math.min(10, opts.settings.concurrency)))
  const maxRetries = opts.maxRetries ?? 2

  await Promise.all(
    opts.repos.map((repo) =>
      limit(async () => {
        if (opts.signal?.aborted) return
        opts.onItem?.({ status: 'start', repo })
        let lastErr: unknown = null
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
          if (opts.signal?.aborted) return
          try {
            const result = await classifyOne(
              opts.settings,
              repo,
              opts.existingTags,
              opts.signal,
            )
            const meta: AiMeta = {
              repoId: repo.id,
              summary: result.summary,
              model: opts.settings.model,
              generatedAt: new Date().toISOString(),
              manualOverride: false,
            }
            opts.onItem?.({ status: 'success', repo, result, meta })
            return
          } catch (e) {
            lastErr = e
            const err = e as AiError
            const isRetryable =
              err.status === 429 ||
              (err.status !== undefined && err.status >= 500) ||
              !err.status
            if (!isRetryable || attempt === maxRetries) break
            const baseDelay = 500 * Math.pow(2, attempt)
            const wait = err.retryAfterMs ?? baseDelay
            await new Promise((r) => setTimeout(r, wait))
          }
        }
        const err = lastErr as Error | undefined
        opts.onItem?.({
          status: 'error',
          repo,
          error: err?.message ?? 'Unknown error',
        })
      }),
    ),
  )
}
