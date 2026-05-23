import { useTranslation } from 'react-i18next'
import { Star, Archive, Info } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { LANGUAGE_COLOR } from '@/lib/language-colors'
import { TAG_COLOR_CLASS } from '@/lib/tag-colors'
import type { TagColor, Tag } from '@/types/tag'
import { cn } from '@/lib/utils'
import { formatNumber, formatRelativeTime } from '@/lib/format'
import type { EnrichedRepo } from '@/hooks/use-filtered-repos'

import { TagPicker } from './tag-picker'

const VISIBLE_TAGS = 3

interface RepoListRowProps {
  repo: EnrichedRepo
  allTags: Tag[]
}

export function RepoListRow({ repo, allTags }: RepoListRowProps) {
  const { t, i18n } = useTranslation()
  const langColor = repo.language
    ? (LANGUAGE_COLOR[repo.language] ?? '#9ca3af')
    : null

  const repoTags = repo.tagIds
    .map((id) => allTags.find((tg) => tg.id === id))
    .filter((x): x is Tag => Boolean(x))

  const visible = repoTags.slice(0, VISIBLE_TAGS)
  const hidden = repoTags.slice(VISIBLE_TAGS)
  const hasDesc = Boolean(repo.description || repo.summary)

  return (
    <div className="hover:bg-muted/40 group flex items-center gap-3 px-3 py-2 transition-colors">
      {/* Name */}
      <Tooltip>
        <TooltipTrigger asChild>
          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground/80 block max-w-[180px] shrink-0 truncate text-sm font-medium sm:max-w-[240px] md:max-w-[280px]"
          >
            <span className="text-muted-foreground">{repo.owner}/</span>
            <span>{repo.name}</span>
          </a>
        </TooltipTrigger>
        <TooltipContent side="top" align="start" className="font-mono text-xs">
          {repo.fullName}
        </TooltipContent>
      </Tooltip>

      {/* Description / Summary info */}
      {hasDesc && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="text-muted-foreground/60 hover:text-foreground inline-flex shrink-0 items-center transition-colors"
              aria-label={t('repo.summary')}
            >
              <Info className="size-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            align="start"
            className="max-w-sm space-y-1.5 text-xs leading-relaxed"
          >
            {repo.description && <p>{repo.description}</p>}
            {repo.summary && (
              <p
                className={cn(
                  'italic opacity-90',
                  repo.description &&
                    'border-foreground/10 border-t pt-1.5',
                )}
              >
                {repo.summary}
              </p>
            )}
          </TooltipContent>
        </Tooltip>
      )}

      {/* Archived flag */}
      {repo.archived && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Archive className="size-3 shrink-0 text-amber-500" />
          </TooltipTrigger>
          <TooltipContent side="top">{t('repo.archived')}</TooltipContent>
        </Tooltip>
      )}

      {/* Language */}
      {repo.language && (
        <span className="text-muted-foreground hidden shrink-0 items-center gap-1 text-xs sm:inline-flex">
          <span
            className="inline-block size-2 rounded-full"
            style={{ background: langColor ?? '#9ca3af' }}
          />
          {repo.language}
        </span>
      )}

      {/* Stars */}
      <span className="text-muted-foreground inline-flex shrink-0 items-center gap-1 font-mono text-xs tabular-nums">
        <Star className="size-3" />
        {formatNumber(repo.stargazersCount)}
      </span>

      {/* Updated time */}
      <span className="text-muted-foreground hidden shrink-0 font-mono text-xs md:inline">
        {formatRelativeTime(repo.pushedAt, i18n.language)}
      </span>

      {/* Tags container — takes remaining space, overflow clipped */}
      <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
        {visible.map((tg) => (
          <Badge
            key={tg.id}
            variant="outline"
            className={cn(
              'shrink-0 gap-1 px-1.5 py-0 text-[10px] font-normal',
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
            <span className="max-w-24 truncate">{tg.name}</span>
          </Badge>
        ))}
        {hidden.length > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-muted-foreground shrink-0 cursor-default font-mono text-[10px]">
                +{hidden.length}
              </span>
            </TooltipTrigger>
            <TooltipContent
              side="top"
              align="start"
              className="max-w-xs space-y-1"
            >
              <div className="flex flex-wrap gap-1">
                {hidden.map((tg) => (
                  <span
                    key={tg.id}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-1.5 py-0 text-[10px]',
                      TAG_COLOR_CLASS[tg.color as TagColor]?.badge ??
                        'bg-muted text-muted-foreground',
                    )}
                  >
                    <span
                      className={cn(
                        'size-1.5 rounded-full',
                        TAG_COLOR_CLASS[tg.color as TagColor]?.dot ??
                          'bg-foreground',
                      )}
                    />
                    {tg.name}
                  </span>
                ))}
              </div>
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* Tag picker — always visible */}
      <div className="shrink-0">
        <TagPicker repo={repo} allTags={allTags} />
      </div>
    </div>
  )
}
