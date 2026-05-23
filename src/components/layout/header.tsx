import { Settings as SettingsIcon, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Logo } from './logo'
import { ThemeToggle } from './theme-toggle'
import { LanguageToggle } from './language-toggle'
import { useSyncStore } from '@/lib/store'
import { cn } from '@/lib/utils'

interface HeaderProps {
  onOpenSettings: () => void
  onSync: () => void
  hasPat: boolean
}

export function Header({ onOpenSettings, onSync, hasPat }: HeaderProps) {
  const { t } = useTranslation()
  const syncStatus = useSyncStore((s) => s.progress.status)
  const isSyncing = syncStatus === 'running'

  return (
    <header className="bg-background/80 sticky top-0 z-30 w-full border-b backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-4 md:px-6">
        <Logo />
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={onSync}
            disabled={!hasPat || isSyncing}
            className="gap-2"
          >
            <RefreshCw
              className={cn('size-3.5', isSyncing && 'animate-spin')}
            />
            <span className="hidden sm:inline">
              {isSyncing ? t('header.syncing') : t('header.sync')}
            </span>
          </Button>
          <LanguageToggle />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenSettings}
            aria-label={t('header.settings')}
          >
            <SettingsIcon className="size-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
