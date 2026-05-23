import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Settings as SettingsIcon, GitBranch } from 'lucide-react'

import { Header } from '@/components/layout/header'
import { BackToTop } from '@/components/layout/back-to-top'
import { Button } from '@/components/ui/button'
import { SettingsDialog } from '@/components/settings/settings-dialog'
import { useSettings, useSyncStore } from '@/lib/store'
import { toast } from 'sonner'
import { fetchStarredRepos } from '@/lib/github'
import { upsertRepos, getRepoCount } from '@/lib/db'
import { RepoBrowser } from '@/components/repo/repo-browser'

function App() {
  const { t } = useTranslation()
  const settings = useSettings((s) => s.settings)
  const setSyncProgress = useSyncStore((s) => s.setProgress)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [initialCount, setInitialCount] = useState<number | null>(null)

  useEffect(() => {
    void getRepoCount().then(setInitialCount)
  }, [])

  const hasPat = settings.github.pat.trim().length > 0

  async function handleSync() {
    if (!hasPat) {
      toast.error(t('empty.noToken.title'))
      setSettingsOpen(true)
      return
    }
    setSyncProgress({
      status: 'running',
      fetched: 0,
      total: null,
      error: null,
    })
    try {
      const repos = await fetchStarredRepos(
        settings.github.pat,
        (p) => {
          setSyncProgress({ fetched: p.fetched })
        },
      )
      await upsertRepos(repos)
      setSyncProgress({
        status: 'success',
        fetched: repos.length,
        total: repos.length,
        lastSyncedAt: new Date().toISOString(),
      })
      toast.success(t('sync.success', { total: repos.length }))
      setInitialCount(repos.length)
      // refresh global repos cache via custom event consumed by RepoBrowser
      window.dispatchEvent(new CustomEvent('stargazer:refresh-repos'))
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setSyncProgress({ status: 'error', error: msg })
      toast.error(t('sync.error', { error: msg }))
    }
  }

  return (
    <div className="bg-background text-foreground flex min-h-full flex-col">
      <Header
        hasPat={hasPat}
        onOpenSettings={() => setSettingsOpen(true)}
        onSync={() => void handleSync()}
      />

      <main className="flex-1">
        {!hasPat ? (
          <EmptyOnboarding onOpenSettings={() => setSettingsOpen(true)} />
        ) : initialCount === 0 ? (
          <EmptyNoRepos
            onSync={() => void handleSync()}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : (
          <RepoBrowser onOpenSettings={() => setSettingsOpen(true)} />
        )}
      </main>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <BackToTop />
    </div>
  )
}

function EmptyOnboarding({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-6 py-32 text-center">
      <div className="bg-muted text-muted-foreground mb-6 flex size-12 items-center justify-center rounded-full">
        <SettingsIcon className="size-5" />
      </div>
      <h1 className="text-xl font-semibold tracking-tight">
        {t('empty.noToken.title')}
      </h1>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
        {t('empty.noToken.description')}
      </p>
      <Button className="mt-6" onClick={onOpenSettings}>
        {t('empty.noToken.cta')}
      </Button>
    </div>
  )
}

function EmptyNoRepos({
  onSync,
  onOpenSettings,
}: {
  onSync: () => void
  onOpenSettings: () => void
}) {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-6 py-32 text-center">
      <div className="bg-muted text-muted-foreground mb-6 flex size-12 items-center justify-center rounded-full">
        <GitBranch className="size-5" />
      </div>
      <h1 className="text-xl font-semibold tracking-tight">
        {t('empty.noRepos.title')}
      </h1>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
        {t('empty.noRepos.description')}
      </p>
      <div className="mt-6 flex gap-2">
        <Button onClick={onSync}>{t('empty.noRepos.cta')}</Button>
        <Button variant="outline" onClick={onOpenSettings}>
          {t('header.settings')}
        </Button>
      </div>
    </div>
  )
}

export default App
