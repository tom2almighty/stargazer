import Dexie, { type Table } from 'dexie'
import { nanoid } from 'nanoid'
import type { StarredRepo } from '@/types/repo'
import type { AiMeta } from '@/types/ai'
import type { Tag, RepoTag, TagColor } from '@/types/tag'
import { TAG_COLORS } from '@/types/tag'

export class StargazerDB extends Dexie {
  repos!: Table<StarredRepo, number>
  aiMeta!: Table<AiMeta, number>
  tags!: Table<Tag, string>
  repoTags!: Table<RepoTag, [number, string]>

  constructor() {
    super('stargazer')
    this.version(1).stores({
      repos: 'id, fullName, language, stargazersCount, pushedAt, starredAt',
      aiMeta: 'repoId, category, generatedAt',
      tags: 'id, name',
      repoTags: '[repoId+tagId], repoId, tagId',
    })
    this.version(2).stores({
      repos: 'id, fullName, language, stargazersCount, pushedAt, starredAt',
      aiMeta: 'repoId, generatedAt',
      tags: 'id, name',
      repoTags: '[repoId+tagId], repoId, tagId',
    })
  }
}

export const db = new StargazerDB()

function pickRandomColor(): TagColor {
  return TAG_COLORS[Math.floor(Math.random() * TAG_COLORS.length)]
}

export async function upsertRepos(repos: StarredRepo[]) {
  if (repos.length === 0) return
  await db.repos.bulkPut(repos)
}

export async function getAllRepos(): Promise<StarredRepo[]> {
  return db.repos.toArray()
}

export async function getRepoCount(): Promise<number> {
  return db.repos.count()
}

export async function clearRepos() {
  await db.repos.clear()
  await db.aiMeta.clear()
  await db.repoTags.clear()
}

export async function getAllAiMeta(): Promise<AiMeta[]> {
  return db.aiMeta.toArray()
}

export async function setAiMeta(meta: AiMeta) {
  await db.aiMeta.put(meta)
}

export async function bulkSetAiMeta(metas: AiMeta[]) {
  if (metas.length === 0) return
  await db.aiMeta.bulkPut(metas)
}

export async function getAllTags(): Promise<Tag[]> {
  return db.tags.orderBy('name').toArray()
}

export async function addTag(tag: Tag) {
  await db.tags.put(tag)
}

export async function deleteTag(id: string) {
  await db.transaction('rw', db.tags, db.repoTags, async () => {
    await db.tags.delete(id)
    await db.repoTags.where('tagId').equals(id).delete()
  })
}

export async function updateTag(tag: Tag) {
  await db.tags.put(tag)
}

export async function getAllRepoTags(): Promise<RepoTag[]> {
  return db.repoTags.toArray()
}

export async function setRepoTags(repoId: number, tagIds: string[]) {
  await db.transaction('rw', db.repoTags, async () => {
    await db.repoTags.where('repoId').equals(repoId).delete()
    if (tagIds.length === 0) return
    await db.repoTags.bulkAdd(tagIds.map((tagId) => ({ repoId, tagId })))
  })
}

export async function addTagToRepos(tagId: string, repoIds: number[]) {
  if (repoIds.length === 0) return
  await db.repoTags.bulkPut(repoIds.map((repoId) => ({ repoId, tagId })))
}

export async function removeTagFromRepos(tagId: string, repoIds: number[]) {
  if (repoIds.length === 0) return
  await db.transaction('rw', db.repoTags, async () => {
    for (const repoId of repoIds) {
      await db.repoTags.delete([repoId, tagId])
    }
  })
}

/**
 * Find tags by name (case-insensitive), creating new ones for unknown names.
 * Returns the Tag objects (existing + newly created).
 */
export async function findOrCreateTagsByName(
  names: string[],
): Promise<Tag[]> {
  if (names.length === 0) return []
  const allTags = await getAllTags()
  const byLower = new Map(allTags.map((t) => [t.name.toLowerCase(), t]))
  const result: Tag[] = []
  const toCreate: Tag[] = []
  for (const raw of names) {
    const name = raw.trim()
    if (!name) continue
    const existing = byLower.get(name.toLowerCase())
    if (existing) {
      result.push(existing)
      continue
    }
    const newTag: Tag = {
      id: nanoid(8),
      name,
      color: pickRandomColor(),
      createdAt: new Date().toISOString(),
    }
    toCreate.push(newTag)
    byLower.set(name.toLowerCase(), newTag)
    result.push(newTag)
  }
  if (toCreate.length > 0) await db.tags.bulkPut(toCreate)
  return result
}

/**
 * Apply AI-suggested tags to a repo: looks up or creates tags by name,
 * then sets the repo's tag list (replacing previous tags).
 */
export async function applyAiTagsToRepo(
  repoId: number,
  tagNames: string[],
): Promise<{ created: number }> {
  const tags = await findOrCreateTagsByName(tagNames)
  const before = await db.tags.count()
  await setRepoTags(
    repoId,
    tags.map((t) => t.id),
  )
  const after = await db.tags.count()
  return { created: Math.max(0, after - before) }
}

export interface ExportPayload {
  version: number
  exportedAt: string
  settings?: unknown
  repos?: StarredRepo[]
  aiMeta?: AiMeta[]
  tags?: Tag[]
  repoTags?: RepoTag[]
}

export async function exportAll(includeRepos: boolean): Promise<ExportPayload> {
  const [aiMeta, tags, repoTags] = await Promise.all([
    db.aiMeta.toArray(),
    db.tags.toArray(),
    db.repoTags.toArray(),
  ])
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    aiMeta,
    tags,
    repoTags,
    repos: includeRepos ? await db.repos.toArray() : undefined,
  }
}

export type ImportMode = 'merge' | 'overwrite'

export async function importAll(payload: ExportPayload, mode: ImportMode) {
  await db.transaction(
    'rw',
    db.repos,
    db.aiMeta,
    db.tags,
    db.repoTags,
    async () => {
      if (mode === 'overwrite') {
        await db.aiMeta.clear()
        await db.tags.clear()
        await db.repoTags.clear()
        if (payload.repos) await db.repos.clear()
      }
      if (payload.repos) await db.repos.bulkPut(payload.repos)
      if (payload.aiMeta) await db.aiMeta.bulkPut(payload.aiMeta)
      if (payload.tags) await db.tags.bulkPut(payload.tags)
      if (payload.repoTags) await db.repoTags.bulkPut(payload.repoTags)
    },
  )
}
