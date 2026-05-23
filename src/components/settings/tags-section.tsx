import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2, Loader2 } from 'lucide-react'
import { nanoid } from 'nanoid'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { addTag, deleteTag, getAllTags } from '@/lib/db'
import type { Tag, TagColor } from '@/types/tag'
import { TAG_COLORS } from '@/types/tag'
import { TAG_COLOR_CLASS } from '@/lib/tag-colors'
import { cn } from '@/lib/utils'

export function TagsSection() {
  const { t } = useTranslation()
  const [tags, setTags] = useState<Tag[] | null>(null)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState<TagColor>('blue')

  useEffect(() => {
    void refresh()
  }, [])

  async function refresh() {
    setTags(await getAllTags())
  }

  async function handleAdd() {
    const name = newName.trim()
    if (!name) return
    if (tags?.some((tg) => tg.name.toLowerCase() === name.toLowerCase()))
      return
    await addTag({
      id: nanoid(8),
      name,
      color: newColor,
      createdAt: new Date().toISOString(),
    })
    setNewName('')
    await refresh()
  }

  async function handleDelete(tag: Tag) {
    if (!confirm(t('settings.tags.deleteConfirm', { name: tag.name }))) return
    await deleteTag(tag.id)
    await refresh()
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-sm font-medium">{t('settings.tags.title')}</h3>
        <p className="text-muted-foreground text-xs">
          {t('settings.tags.description')}
        </p>
      </div>

      <div className="space-y-2 rounded-md border p-3">
        <div className="flex gap-2">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t('settings.tags.name')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                void handleAdd()
              }
            }}
          />
          <Button onClick={() => void handleAdd()} disabled={!newName.trim()}>
            <Plus className="size-4" />
            {t('settings.tags.add')}
          </Button>
        </div>
        <div className="flex flex-wrap gap-1">
          {TAG_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setNewColor(c)}
              className={cn(
                'border-border size-5 rounded-full border-2 transition-all',
                TAG_COLOR_CLASS[c].bg,
                newColor === c && 'ring-foreground ring-2 ring-offset-2',
              )}
              aria-label={c}
            />
          ))}
        </div>
      </div>

      {tags === null ? (
        <div className="text-muted-foreground flex justify-center py-8">
          <Loader2 className="size-4 animate-spin" />
        </div>
      ) : tags.length === 0 ? (
        <p className="text-muted-foreground py-6 text-center text-sm">
          {t('tags.noTags')}
        </p>
      ) : (
        <ul className="divide-y rounded-md border">
          {tags.map((tg) => (
            <li
              key={tg.id}
              className="flex items-center justify-between gap-2 px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'size-3 rounded-full',
                    TAG_COLOR_CLASS[tg.color as TagColor]?.bg ?? 'bg-muted',
                  )}
                />
                <span className="text-sm">{tg.name}</span>
              </div>
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => void handleDelete(tg)}
              >
                <Trash2 className="text-destructive size-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
