import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2, Square } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { batchClassify } from '@/lib/ai'
import { setAiMeta, applyAiTagsToRepo } from '@/lib/db'
import { useAiBatchStore, useSettings } from '@/lib/store'
import { KEYS } from '@/hooks/use-data'
import type { EnrichedRepo } from '@/hooks/use-filtered-repos'
import type { Tag } from '@/types/tag'
import { toast } from 'sonner'

type Scope = 'all' | 'untagged' | 'filtered'

interface ClassifyDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  allRepos: EnrichedRepo[]
  filteredRepos: EnrichedRepo[]
  allTags: Tag[]
}

export function ClassifyDialog({
  open,
  onOpenChange,
  allRepos,
  filteredRepos,
  allTags,
}: ClassifyDialogProps) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const settings = useSettings((s) => s.settings)
  const progress = useAiBatchStore((s) => s.progress)
  const setProgress = useAiBatchStore((s) => s.set)
  const reset = useAiBatchStore((s) => s.reset)
  const [scope, setScope] = useState<Scope>('untagged')
  const abortRef = useRef<AbortController | null>(null)

  const target = useMemo(() => {
    switch (scope) {
      case 'all':
        return allRepos.filter((r) => !r.manualOverride)
      case 'untagged':
        return allRepos.filter(
          (r) => r.tagIds.length === 0 && !r.manualOverride,
        )
      case 'filtered':
        return filteredRepos.filter((r) => !r.manualOverride)
    }
  }, [scope, allRepos, filteredRepos])

  async function start() {
    if (target.length === 0) return
    abortRef.current = new AbortController()
    reset()
    setProgress({ total: target.length, running: true })

    await batchClassify({
      settings: settings.ai,
      existingTags: allTags,
      repos: target,
      signal: abortRef.current.signal,
      onItem: (item) => {
        if (item.status === 'start') {
          setProgress({ currentRepo: item.repo.fullName })
        } else if (item.status === 'success') {
          void (async () => {
            await setAiMeta(item.meta)
            if (item.result.tags.length > 0) {
              await applyAiTagsToRepo(item.repo.id, item.result.tags)
            }
          })()
          setProgress({
            done: useAiBatchStore.getState().progress.done + 1,
            succeeded: useAiBatchStore.getState().progress.succeeded + 1,
          })
        } else if (item.status === 'error') {
          setProgress({
            done: useAiBatchStore.getState().progress.done + 1,
            failed: useAiBatchStore.getState().progress.failed + 1,
            errors: [
              ...useAiBatchStore.getState().progress.errors,
              {
                repoId: item.repo.id,
                fullName: item.repo.fullName,
                message: item.error,
              },
            ],
          })
        }
      },
    })

    setProgress({ running: false, currentRepo: undefined })
    void qc.invalidateQueries({ queryKey: KEYS.aiMeta })
    void qc.invalidateQueries({ queryKey: KEYS.tags })
    void qc.invalidateQueries({ queryKey: KEYS.repoTags })
    const final = useAiBatchStore.getState().progress
    toast.success(
      t('ai.classify.done', {
        succeeded: final.succeeded,
        failed: final.failed,
      }),
    )
  }

  function stop() {
    abortRef.current?.abort()
    setProgress({ running: false })
  }

  const pct =
    progress.total > 0
      ? Math.round((progress.done / progress.total) * 100)
      : 0

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!progress.running) onOpenChange(v)
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('ai.classify.title')}</DialogTitle>
          <DialogDescription>
            {t('ai.classify.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{t('ai.classify.scope')}</Label>
            <Select
              value={scope}
              onValueChange={(v) => setScope(v as Scope)}
              disabled={progress.running}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="untagged">
                  {t('ai.classify.scopeUntagged')}
                </SelectItem>
                <SelectItem value="filtered">
                  {t('ai.classify.scopeFiltered')}
                </SelectItem>
                <SelectItem value="all">
                  {t('ai.classify.scopeAll')}
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-muted-foreground text-xs">
              {t('ai.classify.selected', { count: target.length })}
            </p>
          </div>

          {(progress.running || progress.done > 0) && (
            <div className="space-y-2">
              <Progress value={pct} className="h-1.5" />
              <div className="text-muted-foreground flex justify-between font-mono text-xs tabular-nums">
                <span>
                  {progress.done} / {progress.total}
                </span>
                <span>
                  ✓ {progress.succeeded} · ✗ {progress.failed}
                </span>
              </div>
              {progress.currentRepo && progress.running && (
                <p className="text-muted-foreground truncate font-mono text-xs">
                  {progress.currentRepo}
                </p>
              )}
            </div>
          )}

          {progress.errors.length > 0 && (
            <div>
              <Label className="mb-1.5 text-xs">
                {t('ai.classify.errors')} ({progress.errors.length})
              </Label>
              <ScrollArea className="h-32 rounded-md border">
                <ul className="divide-y text-xs">
                  {progress.errors.map((e) => (
                    <li
                      key={e.repoId}
                      className="space-y-0.5 px-2 py-1.5"
                    >
                      <div className="text-foreground truncate font-mono">
                        {e.fullName}
                      </div>
                      <div className="text-destructive truncate">
                        {e.message}
                      </div>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </div>
          )}
        </div>

        <DialogFooter>
          {progress.running ? (
            <Button variant="destructive" onClick={stop}>
              <Square className="size-4" />
              {t('ai.classify.stop')}
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                {t('common.close')}
              </Button>
              <Button
                disabled={target.length === 0}
                onClick={() => void start()}
              >
                {progress.running && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                {t('ai.classify.start')}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
