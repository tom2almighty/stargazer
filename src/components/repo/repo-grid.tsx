import { useEffect, useState } from 'react'
import type { EnrichedRepo } from '@/hooks/use-filtered-repos'
import type { Tag } from '@/types/tag'
import { RepoCard } from './repo-card'
import { RepoListRow } from './repo-list-row'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

const INITIAL_PAGE_SIZE = 60
const PAGE_INCREMENT = 60

interface RepoGridProps {
  repos: EnrichedRepo[]
  view: 'grid' | 'list'
  cardCols: 1 | 2 | 3 | 4
  tags: Tag[]
}

const GRID_COLS: Record<1 | 2 | 3 | 4, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4',
}

export function RepoGrid({ repos, view, cardCols, tags }: RepoGridProps) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(INITIAL_PAGE_SIZE)

  // Reset paging when the underlying list shrinks (e.g. after filter change)
  useEffect(() => {
    setVisible(INITIAL_PAGE_SIZE)
  }, [repos.length])

  const shown = repos.slice(0, visible)
  const hasMore = visible < repos.length

  return (
    <div className="space-y-4">
      {view === 'grid' ? (
        <div className={cn('grid gap-3', GRID_COLS[cardCols])}>
          {shown.map((repo) => (
            <RepoCard key={repo.id} repo={repo} allTags={tags} />
          ))}
        </div>
      ) : (
        <ul className="bg-background divide-y rounded-md border">
          {shown.map((repo) => (
            <li key={repo.id}>
              <RepoListRow repo={repo} allTags={tags} />
            </li>
          ))}
        </ul>
      )}
      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            onClick={() => setVisible((v) => v + PAGE_INCREMENT)}
          >
            {t('common.loadMore')} (+{Math.min(PAGE_INCREMENT, repos.length - visible)})
          </Button>
        </div>
      )}
    </div>
  )
}
