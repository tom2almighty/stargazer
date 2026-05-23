import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'

import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { useFiltersStore } from '@/lib/store'
import type { TimeRange } from '@/types/repo'
import type { Tag, TagColor } from '@/types/tag'
import { TAG_COLOR_CLASS } from '@/lib/tag-colors'
import { LANGUAGE_COLOR } from '@/lib/language-colors'
import { cn } from '@/lib/utils'

interface FilterPanelProps {
  allLanguages: Array<{ name: string; count: number }>
  tags: Tag[]
  tagUsage: Map<string, number>
}

export function FilterPanel({
  allLanguages,
  tags,
  tagUsage,
}: FilterPanelProps) {
  const { t } = useTranslation()
  const filters = useFiltersStore((s) => s.filters)
  const patchFilters = useFiltersStore((s) => s.patchFilters)
  const resetFilters = useFiltersStore((s) => s.resetFilters)

  function toggle(arr: string[], v: string): string[] {
    return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]
  }

  const isDefault =
    !filters.query &&
    filters.languages.length === 0 &&
    filters.tagIds.length === 0 &&
    filters.starsMin === undefined &&
    filters.starsMax === undefined &&
    filters.pushedWithin === 'all' &&
    filters.archived === 'any'

  return (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">{t('filters.title')}</h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          disabled={isDefault}
          onClick={resetFilters}
        >
          {t('filters.reset')}
        </Button>
      </div>

      <Section title={t('filters.tags')} count={tags.length}>
        {tags.length === 0 ? (
          <p className="text-muted-foreground text-xs">{t('tags.noTags')}</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tg) => {
              const selected = filters.tagIds.includes(tg.id)
              const count = tagUsage.get(tg.id) ?? 0
              return (
                <button
                  key={tg.id}
                  type="button"
                  onClick={() =>
                    patchFilters({ tagIds: toggle(filters.tagIds, tg.id) })
                  }
                  className={cn(
                    'group inline-flex h-6 items-center gap-1.5 rounded-full border px-2 text-xs transition-colors',
                    selected
                      ? cn(
                          'border-foreground/40',
                          TAG_COLOR_CLASS[tg.color as TagColor]?.badge ??
                            'bg-foreground/10',
                        )
                      : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/30',
                  )}
                >
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      TAG_COLOR_CLASS[tg.color as TagColor]?.dot ??
                        'bg-foreground',
                    )}
                  />
                  <span className="truncate">{tg.name}</span>
                  <span className="text-muted-foreground/70 font-mono tabular-nums">
                    {count}
                  </span>
                  {selected && <Check className="size-3" />}
                </button>
              )
            })}
          </div>
        )}
      </Section>

      <Section title={t('filters.languages')} count={allLanguages.length}>
        {allLanguages.length === 0 ? (
          <p className="text-muted-foreground text-xs">—</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {allLanguages.map((lang) => {
              const selected = filters.languages.includes(lang.name)
              const color = LANGUAGE_COLOR[lang.name] ?? '#9ca3af'
              return (
                <button
                  key={lang.name}
                  type="button"
                  onClick={() =>
                    patchFilters({
                      languages: toggle(filters.languages, lang.name),
                    })
                  }
                  className={cn(
                    'inline-flex h-6 items-center gap-1.5 rounded-full border px-2 text-xs transition-colors',
                    selected
                      ? 'border-foreground/40 bg-foreground/5'
                      : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/30',
                  )}
                >
                  <span
                    className="size-1.5 rounded-full"
                    style={{ background: color }}
                  />
                  <span className="truncate">{lang.name}</span>
                  <span className="text-muted-foreground/70 font-mono tabular-nums">
                    {lang.count}
                  </span>
                  {selected && <Check className="size-3" />}
                </button>
              )
            })}
          </div>
        )}
      </Section>

      <Section title={t('filters.stars')}>
        <div className="flex gap-2">
          <Input
            type="number"
            min={0}
            value={filters.starsMin ?? ''}
            onChange={(e) =>
              patchFilters({
                starsMin: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            placeholder={t('filters.starsMin')}
            className="h-8 text-xs"
          />
          <Input
            type="number"
            min={0}
            value={filters.starsMax ?? ''}
            onChange={(e) =>
              patchFilters({
                starsMax: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            placeholder={t('filters.starsMax')}
            className="h-8 text-xs"
          />
        </div>
      </Section>

      <Section title={t('filters.pushedWithin')}>
        <Select
          value={filters.pushedWithin}
          onValueChange={(v) =>
            patchFilters({ pushedWithin: v as TimeRange })
          }
        >
          <SelectTrigger size="sm" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('filters.pushedAll')}</SelectItem>
            <SelectItem value="week">{t('filters.pushedWeek')}</SelectItem>
            <SelectItem value="month">{t('filters.pushedMonth')}</SelectItem>
            <SelectItem value="year">{t('filters.pushedYear')}</SelectItem>
          </SelectContent>
        </Select>
      </Section>

      <Section title={t('filters.archived')}>
        <ToggleGroup
          type="single"
          value={filters.archived}
          onValueChange={(v) => {
            if (!v) return
            patchFilters({ archived: v as 'any' | 'yes' | 'no' })
          }}
          className="w-full"
        >
          <ToggleGroupItem value="any" size="sm" className="flex-1 text-xs">
            {t('filters.archivedAny')}
          </ToggleGroupItem>
          <ToggleGroupItem value="no" size="sm" className="flex-1 text-xs">
            {t('filters.archivedNo')}
          </ToggleGroupItem>
          <ToggleGroupItem value="yes" size="sm" className="flex-1 text-xs">
            {t('filters.archivedYes')}
          </ToggleGroupItem>
        </ToggleGroup>
      </Section>
    </div>
  )
}

function Section({
  title,
  count,
  children,
}: {
  title: string
  count?: number
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <Label className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
          {title}
        </Label>
        {count !== undefined && (
          <span className="text-muted-foreground font-mono text-[11px] tabular-nums">
            {count}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}
