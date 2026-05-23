import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { nanoid } from 'nanoid'
import { Plus, Check, Tag as TagIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { TAG_COLOR_CLASS } from '@/lib/tag-colors'
import type { TagColor, Tag } from '@/types/tag'
import { TAG_COLORS } from '@/types/tag'
import { addTag, setRepoTags } from '@/lib/db'
import { KEYS } from '@/hooks/use-data'
import { cn } from '@/lib/utils'
import type { EnrichedRepo } from '@/hooks/use-filtered-repos'

interface TagPickerProps {
  repo: EnrichedRepo
  allTags: Tag[]
}

function pickRandomColor(): TagColor {
  return TAG_COLORS[Math.floor(Math.random() * TAG_COLORS.length)]
}

export function TagPicker({ repo, allTags }: TagPickerProps) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<string[]>(repo.tagIds)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (open) setDraft(repo.tagIds)
  }, [open, repo.tagIds])

  function toggle(tagId: string) {
    setDraft((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId],
    )
  }

  async function commit(nextOpen: boolean) {
    if (nextOpen) {
      setDraft(repo.tagIds)
      setSearch('')
      setOpen(true)
      return
    }
    setOpen(false)
    if (
      draft.length !== repo.tagIds.length ||
      draft.some((id) => !repo.tagIds.includes(id))
    ) {
      await setRepoTags(repo.id, draft)
      void qc.invalidateQueries({ queryKey: KEYS.repoTags })
    }
  }

  async function createAndSelect(name: string) {
    const trimmed = name.trim()
    if (!trimmed) return
    const exists = allTags.find(
      (t) => t.name.toLowerCase() === trimmed.toLowerCase(),
    )
    if (exists) {
      toggle(exists.id)
      setSearch('')
      return
    }
    const tag: Tag = {
      id: nanoid(8),
      name: trimmed,
      color: pickRandomColor(),
      createdAt: new Date().toISOString(),
    }
    await addTag(tag)
    void qc.invalidateQueries({ queryKey: KEYS.tags })
    setDraft((prev) => [...prev, tag.id])
    setSearch('')
  }

  return (
    <Popover open={open} onOpenChange={commit}>
      <PopoverTrigger asChild>
        <Button
          size="xs"
          variant="ghost"
          className="text-muted-foreground hover:text-foreground h-5 gap-1 border border-dashed px-1.5 text-[10px] font-normal"
        >
          <Plus className="size-2.5" />
          {t('repo.addTags')}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 p-0">
        <Command>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder={t('tags.select')}
            className="h-8 text-xs"
          />
          <CommandList>
            <CommandEmpty className="text-muted-foreground py-3 text-center text-xs">
              {search.trim() ? (
                <button
                  type="button"
                  onClick={() => void createAndSelect(search)}
                  className="text-foreground inline-flex items-center gap-1 hover:underline"
                >
                  <Plus className="size-3" />
                  {t('tags.createNamed', { name: search.trim() })}
                </button>
              ) : (
                <span>{t('tags.noTags')}</span>
              )}
            </CommandEmpty>
            {allTags.length > 0 && (
              <CommandGroup>
                {allTags.map((tg) => {
                  const selected = draft.includes(tg.id)
                  return (
                    <CommandItem
                      key={tg.id}
                      value={tg.name}
                      onSelect={() => toggle(tg.id)}
                      className="text-xs"
                    >
                      <div className="flex flex-1 items-center gap-2">
                        <span
                          className={cn(
                            'size-2 rounded-full',
                            TAG_COLOR_CLASS[tg.color as TagColor]?.dot ??
                              'bg-foreground',
                          )}
                        />
                        <span className="truncate">{tg.name}</span>
                      </div>
                      {selected && <Check className="size-3" />}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            )}
            {search.trim() &&
              !allTags.some(
                (t) =>
                  t.name.toLowerCase() === search.trim().toLowerCase(),
              ) && (
                <CommandGroup>
                  <CommandItem
                    value={`__create_${search}`}
                    onSelect={() => void createAndSelect(search)}
                    className="text-xs"
                  >
                    <Plus className="size-3" />
                    <span>{t('tags.createNamed', { name: search.trim() })}</span>
                  </CommandItem>
                </CommandGroup>
              )}
            {allTags.length === 0 && !search.trim() && (
              <div className="text-muted-foreground px-3 py-2 text-xs">
                <TagIcon className="mr-1 inline size-3" />
                {t('tags.startTyping')}
              </div>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
