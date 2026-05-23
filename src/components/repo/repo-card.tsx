import { useTranslation } from 'react-i18next'
import {
  Star,
  GitFork,
  ExternalLink,
  Archive,
  GitFork as ForkIcon,
} from 'lucide-react'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LANGUAGE_COLOR } from '@/lib/language-colors'
import { TAG_COLOR_CLASS } from '@/lib/tag-colors'
import type { TagColor, Tag } from '@/types/tag'
import { cn } from '@/lib/utils'
import { formatNumber, formatRelativeTime } from '@/lib/format'
import type { EnrichedRepo } from '@/hooks/use-filtered-repos'

import { TagPicker } from './tag-picker'

interface RepoCardProps {
  repo: EnrichedRepo
  allTags: Tag[]
}

export function RepoCard({ repo, allTags }: RepoCardProps) {
  const { t, i18n } = useTranslation()
  const langColor = repo.language
    ? (LANGUAGE_COLOR[repo.language] ?? '#9ca3af')
    : null

  const repoTags = repo.tagIds
    .map((id) => allTags.find((tg) => tg.id === id))
    .filter((x): x is Tag => Boolean(x))

  return (
    <Card className="hover:border-foreground/30 group relative gap-0 overflow-hidden border p-4 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground/80 group/link block"
          >
            <div className="text-muted-foreground text-xs font-medium">
              {repo.owner}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold">
                {repo.name}
              </span>
              <ExternalLink className="text-muted-foreground size-3 opacity-0 transition-opacity group-hover/link:opacity-100" />
            </div>
          </a>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {repo.archived && (
            <Badge
              variant="outline"
              className="border-amber-500/40 bg-amber-500/10 px-1.5 py-0 text-[10px] text-amber-700 dark:text-amber-300"
            >
              <Archive className="size-2.5" />
              {t('repo.archived')}
            </Badge>
          )}
          {repo.fork && (
            <Badge
              variant="outline"
              className="px-1.5 py-0 text-[10px]"
              title={t('repo.fork')}
            >
              <ForkIcon className="size-2.5" />
            </Badge>
          )}
        </div>
      </div>

      <p className="text-muted-foreground mt-2 line-clamp-2 text-xs leading-relaxed">
        {repo.description || t('repo.noDescription')}
      </p>

      {repo.summary && (
        <p className="text-foreground/80 mt-2 line-clamp-2 rounded-md border-l-2 border-blue-500/40 bg-blue-500/5 px-2 py-1.5 text-xs leading-relaxed italic">
          {repo.summary}
        </p>
      )}

      <div className="text-muted-foreground mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
        {repo.language && (
          <span className="flex items-center gap-1">
            <span
              className="inline-block size-2.5 rounded-full"
              style={{ background: langColor ?? '#9ca3af' }}
            />
            {repo.language}
          </span>
        )}
        <span className="flex items-center gap-1 font-mono tabular-nums">
          <Star className="size-3" />
          {formatNumber(repo.stargazersCount)}
        </span>
        <span className="flex items-center gap-1 font-mono tabular-nums">
          <GitFork className="size-3" />
          {formatNumber(repo.forksCount)}
        </span>
        <span className="font-mono">
          {formatRelativeTime(repo.pushedAt, i18n.language)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {repoTags.map((tg) => (
          <Badge
            key={tg.id}
            variant="outline"
            className={cn(
              'gap-1 px-1.5 py-0 text-[10px] font-normal',
              TAG_COLOR_CLASS[tg.color as TagColor]?.badge ??
                'bg-muted text-muted-foreground',
            )}
          >
            <span
              className={cn(
                'size-1.5 rounded-full',
                TAG_COLOR_CLASS[tg.color as TagColor]?.dot ?? 'bg-foreground',
              )}
            />
            {tg.name}
          </Badge>
        ))}
        <TagPicker repo={repo} allTags={allTags} />
      </div>
    </Card>
  )
}
