import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, Upload, Trash2, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  exportAll,
  importAll,
  clearRepos,
  type ImportMode,
  type ExportPayload,
} from '@/lib/db'
import { useSettings } from '@/lib/store'
import { toast } from 'sonner'

export function DataSection() {
  const { t } = useTranslation()
  const settings = useSettings((s) => s.settings)
  const setSettings = useSettings((s) => s.setSettings)
  const [includeRepos, setIncludeRepos] = useState(false)
  const [includeSecrets, setIncludeSecrets] = useState(false)
  const [importMode, setImportMode] = useState<ImportMode>('merge')
  const [busy, setBusy] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  async function handleExport() {
    setBusy(true)
    try {
      const payload = await exportAll(includeRepos)
      payload.settings = includeSecrets
        ? settings
        : {
            ...settings,
            github: { pat: '' },
            ai: { ...settings.ai, apiKey: '' },
          }
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const ts = new Date().toISOString().replace(/[:.]/g, '-')
      a.download = `stargazer-export-${ts}.json`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setBusy(false)
    }
  }

  async function handleImport(file: File) {
    setBusy(true)
    try {
      const text = await file.text()
      const payload = JSON.parse(text) as ExportPayload
      if (!payload.version)
        throw new Error('Invalid file: missing version')
      await importAll(payload, importMode)
      if (payload.settings) {
        const incoming = payload.settings as typeof settings
        setSettings({
          ...settings,
          ...incoming,
          github: {
            pat:
              incoming.github?.pat?.trim()
                ? incoming.github.pat
                : settings.github.pat,
          },
          ai: {
            ...settings.ai,
            ...incoming.ai,
            apiKey:
              incoming.ai?.apiKey?.trim()
                ? incoming.ai.apiKey
                : settings.ai.apiKey,
          },
        })
      }
      toast.success(t('settings.data.importOk'))
      window.dispatchEvent(new CustomEvent('stargazer:refresh-repos'))
    } catch (e) {
      toast.error(
        t('settings.data.importFail', {
          error: e instanceof Error ? e.message : String(e),
        }),
      )
    } finally {
      setBusy(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  async function handleClear() {
    if (!confirm(t('settings.data.clearConfirm'))) return
    setBusy(true)
    try {
      await clearRepos()
      window.dispatchEvent(new CustomEvent('stargazer:refresh-repos'))
      toast.success('Cleared')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-medium">
            {t('settings.data.exportTitle')}
          </h3>
          <p className="text-muted-foreground text-xs">
            {t('settings.data.description')}
          </p>
        </div>
        <div className="space-y-2 rounded-md border p-3">
          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={includeRepos}
              onCheckedChange={(v) => setIncludeRepos(v === true)}
            />
            {t('settings.data.exportRepos')}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={includeSecrets}
              onCheckedChange={(v) => setIncludeSecrets(v === true)}
            />
            <span className="text-amber-700 dark:text-amber-400">
              {t('settings.data.exportSecrets')}
            </span>
          </label>
        </div>
        <Button
          onClick={() => void handleExport()}
          disabled={busy}
          className="gap-2"
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          {t('settings.data.exportButton')}
        </Button>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-medium">
          {t('settings.data.importTitle')}
        </h3>
        <div className="space-y-2">
          <Label>{t('settings.data.importMode')}</Label>
          <Select
            value={importMode}
            onValueChange={(v) => setImportMode(v as ImportMode)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="merge">
                {t('settings.data.importMerge')}
              </SelectItem>
              <SelectItem value="overwrite">
                {t('settings.data.importOverwrite')}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void handleImport(f)
          }}
        />
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => fileInput.current?.click()}
          className="gap-2"
        >
          <Upload className="size-4" />
          {t('settings.data.importButton')}
        </Button>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-medium">{t('settings.data.clearTitle')}</h3>
        <p className="text-muted-foreground text-xs">
          {t('settings.data.clearDescription')}
        </p>
        <Button
          variant="destructive"
          disabled={busy}
          onClick={() => void handleClear()}
          className="gap-2"
        >
          <Trash2 className="size-4" />
          {t('settings.data.clearButton')}
        </Button>
      </section>
    </div>
  )
}
