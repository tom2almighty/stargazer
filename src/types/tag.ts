export interface Tag {
  id: string
  name: string
  color: string
  createdAt: string
}

export interface RepoTag {
  repoId: number
  tagId: string
}

export const TAG_COLORS = [
  'slate',
  'gray',
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
] as const

export type TagColor = (typeof TAG_COLORS)[number]
