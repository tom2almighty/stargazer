import { useTranslation } from 'react-i18next'
import {
  Search,
  X,
  ArrowDownUp,
  LayoutGrid,
  List,
  Columns2,
  Columns3,
  Columns4,
  Square,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useFiltersStore, useSettings } from '@/lib/store'
import type { RepoSortKey } from '@/types/repo'
import { cn } from '@/lib/utils'

interface RepoToolbarProps {
  total: number
  shown: number
  rightSlot?: ReactNode
}

const CARD_COLS_OPTIONS: Array<{
  value: 1 | 2 | 3 | 4
  Icon: typeof Square
}> = [
  { value: 1, Icon: Square },
  { value: 2, Icon: Columns2 },
  { value: 3, Icon: Columns3 },
  { value: 4, Icon: Columns4 },
]

export function RepoToolbar({ total, shown, rightSlot }: RepoToolbarProps) {
  const { t } = useTranslation()
  const filters = useFiltersStore((s) => s.filters)
  const patchFilters = useFiltersStore((s) => s.patchFilters)
  const view = useSettings((s) => s.settings.ui.view)
  const cardCols = useSettings((s) => s.settings.ui.cardCols)
  const patchUi = useSettings((s) => s.patchUi)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative max-w-md flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={filters.query}
            onChange={(e) => patchFilters({ query: e.target.value })}
            placeholder={t('filters.searchPlaceholder')}
            className="pr-8 pl-9"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => patchFilters({ query: '' })}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
              aria-label="Clear"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <span className="text-muted-foreground hidden text-xs tabular-nums sm:inline">
          {t('filters.showing', { shown, total })}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={filters.sortBy}
          onValueChange={(v) => patchFilters({ sortBy: v as RepoSortKey })}
        >
          <SelectTrigger size="sm" className="min-w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="starredAt">
              {t('filters.sort.starredAt')}
            </SelectItem>
            <SelectItem value="pushedAt">
              {t('filters.sort.pushedAt')}
            </SelectItem>
            <SelectItem value="stargazersCount">
              {t('filters.sort.stargazersCount')}
            </SelectItem>
            <SelectItem value="name">{t('filters.sort.name')}</SelectItem>
          </SelectContent>
        </Select>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="px-2"
              onClick={() =>
                patchFilters({
                  sortDir: filters.sortDir === 'desc' ? 'asc' : 'desc',
                })
              }
              aria-label={filters.sortDir === 'desc' ? 'Desc' : 'Asc'}
            >
              <ArrowDownUp
                className={cn(
                  'size-3.5 transition-transform',
                  filters.sortDir === 'asc' && 'rotate-180',
                )}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {filters.sortDir === 'desc' ? t('filters.desc') : t('filters.asc')}
          </TooltipContent>
        </Tooltip>

        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && patchUi({ view: v as 'grid' | 'list' })}
          className="bg-background"
        >
          <ToggleGroupItem value="grid" size="sm" aria-label={t('filters.grid')}>
            <LayoutGrid className="size-3.5" />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" size="sm" aria-label={t('filters.list')}>
            <List className="size-3.5" />
          </ToggleGroupItem>
        </ToggleGroup>

        {view === 'grid' && (
          <ToggleGroup
            type="single"
            value={String(cardCols)}
            onValueChange={(v) => {
              if (!v) return
              patchUi({ cardCols: Number(v) as 1 | 2 | 3 | 4 })
            }}
            className="bg-background hidden sm:inline-flex"
          >
            {CARD_COLS_OPTIONS.map(({ value, Icon }) => (
              <ToggleGroupItem
                key={value}
                value={String(value)}
                size="sm"
                aria-label={t('filters.cardCols', { count: value })}
                title={t('filters.cardCols', { count: value })}
              >
                <Icon className="size-3.5" />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}

        {rightSlot}
      </div>
    </div>
  )
}
