import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { GithubSection } from './github-section'
import { AiSection } from './ai-section'
import { TagsSection } from './tags-section'
import { DataSection } from './data-section'

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { t } = useTranslation()
  const [tab, setTab] = useState('github')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-3xl">
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle>{t('settings.title')}</DialogTitle>
          <DialogDescription>{t('settings.description')}</DialogDescription>
        </DialogHeader>
        <Tabs
          value={tab}
          onValueChange={setTab}
          className="flex min-h-0 flex-1 flex-col"
        >
          <TabsList className="bg-background mx-6 mt-4 inline-flex h-9 w-fit gap-1 self-start rounded-md border p-1">
            <TabsTrigger value="github">{t('settings.tabs.github')}</TabsTrigger>
            <TabsTrigger value="ai">{t('settings.tabs.ai')}</TabsTrigger>
            <TabsTrigger value="tags">{t('settings.tabs.tags')}</TabsTrigger>
            <TabsTrigger value="data">{t('settings.tabs.data')}</TabsTrigger>
          </TabsList>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-4 pb-6">
            <TabsContent value="github" className="mt-0">
              <GithubSection />
            </TabsContent>
            <TabsContent value="ai" className="mt-0">
              <AiSection />
            </TabsContent>
            <TabsContent value="tags" className="mt-0">
              <TagsSection />
            </TabsContent>
            <TabsContent value="data" className="mt-0">
              <DataSection />
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
