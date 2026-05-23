import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Sparkles, Filter } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

import { useFiltersStore, useSettings } from '@/lib/store'
import {
  useAiMeta,
  useRefreshOnExternal,
  useRepoTags,
  useRepos,
  useTags,
} from '@/hooks/use-data'
import {
  aggregateLanguages,
  aggregateTagsUsage,
  enrichRepos,
  useFilteredRepos,
} from '@/hooks/use-filtered-repos'
import { FilterPanel } from '@/components/filters/filter-panel'
import { RepoToolbar } from './repo-toolbar'
import { RepoGrid } from './repo-grid'
import { ClassifyDialog } from '@/components/ai/classify-dialog'

interface RepoBrowserProps {
  onOpenSettings: () => void
}

export function RepoBrowser({ onOpenSettings }: RepoBrowserProps) {
  const { t } = useTranslation()
  const filters = useFiltersStore((s) => s.filters)
  const ui = useSettings((s) => s.settings.ui)
  const aiCfg = useSettings((s) => s.settings.ai)

  useRefreshOnExternal()
  const repos = useRepos()
  const aiMeta = useAiMeta()
  const tags = useTags()
  const repoTags = useRepoTags()
  const [classifyOpen, setClassifyOpen] = useState(false)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  const enriched = useMemo(
    () => enrichRepos(repos.data ?? [], aiMeta.data ?? [], repoTags.data ?? []),
    [repos.data, aiMeta.data, repoTags.data],
  )
  const filtered = useFilteredRepos(enriched, filters)
  const languages = useMemo(() => aggregateLanguages(enriched), [enriched])
  const tagUsage = useMemo(() => aggregateTagsUsage(enriched), [enriched])

  const filterPanel = (
    <FilterPanel
      allLanguages={languages}
      tags={tags.data ?? []}
      tagUsage={tagUsage}
    />
  )

  return (
    <div className="mx-auto flex w-full max-w-[1500px] gap-6 px-4 py-6 md:px-6">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
          {filterPanel}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <RepoToolbar
          total={enriched.length}
          shown={filtered.length}
          rightSlot={
            <>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => setClassifyOpen(true)}
                disabled={!aiCfg.apiKey || !aiCfg.baseUrl}
              >
                <Sparkles className="size-3.5" />
                {t('repo.classify')}
              </Button>
              <Sheet
                open={mobileFilterOpen}
                onOpenChange={setMobileFilterOpen}
              >
                <SheetTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 lg:hidden"
                  >
                    <Filter className="size-3.5" />
                    {t('filters.title')}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 p-0">
                  <SheetHeader className="border-b px-4 py-3">
                    <SheetTitle>{t('filters.title')}</SheetTitle>
                  </SheetHeader>
                  <ScrollArea className="h-[calc(100vh-3.5rem)] px-4 py-4">
                    {filterPanel}
                  </ScrollArea>
                </SheetContent>
              </Sheet>
            </>
          }
        />

        <div className="mt-4">
          {filtered.length === 0 ? (
            <EmptyResults onOpenSettings={onOpenSettings} />
          ) : (
            <RepoGrid
              repos={filtered}
              view={ui.view}
              cardCols={ui.cardCols}
              tags={tags.data ?? []}
            />
          )}
        </div>
      </div>

      <ClassifyDialog
        open={classifyOpen}
        onOpenChange={setClassifyOpen}
        allRepos={enriched}
        filteredRepos={filtered}
        allTags={tags.data ?? []}
      />
    </div>
  )
}

function EmptyResults({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t } = useTranslation()
  const resetFilters = useFiltersStore((s) => s.resetFilters)
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed py-24 text-center">
      <h3 className="text-base font-medium">{t('empty.noResults.title')}</h3>
      <p className="text-muted-foreground mt-1 text-sm">
        {t('empty.noResults.description')}
      </p>
      <div className="mt-4 flex gap-2">
        <Button variant="outline" onClick={resetFilters}>
          {t('filters.reset')}
        </Button>
        <Button variant="ghost" onClick={onOpenSettings}>
          {t('header.settings')}
        </Button>
      </div>
    </div>
  )
}
