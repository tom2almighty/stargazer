import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Loader2,
  ChevronDown,
  RefreshCw,
  Check,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useSettings } from '@/lib/store'
import { fetchModels, testAiConnection } from '@/lib/ai'
import { DEFAULT_SYSTEM_PROMPT, PROVIDER_PRESETS } from '@/lib/constants'
import type { AiFormat } from '@/types/settings'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export function AiSection() {
  const { t } = useTranslation()
  const settings = useSettings((s) => s.settings)
  const patchAi = useSettings((s) => s.patchAi)
  const [draft, setDraft] = useState(settings.ai)
  const [showKey, setShowKey] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{
    ok: boolean
    msg: string
  } | null>(null)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [extraHeadersText, setExtraHeadersText] = useState(
    Object.keys(draft.extraHeaders ?? {}).length > 0
      ? JSON.stringify(draft.extraHeaders, null, 2)
      : '',
  )
  const [extraHeadersError, setExtraHeadersError] = useState<string | null>(null)

  const [fetchingModels, setFetchingModels] = useState(false)
  const [fetchedModels, setFetchedModels] = useState<string[]>([])
  const [modelOpen, setModelOpen] = useState(false)

  const dirty =
    JSON.stringify(draft) !== JSON.stringify(settings.ai) ||
    JSON.stringify(tryParseHeaders(extraHeadersText) ?? {}) !==
      JSON.stringify(settings.ai.extraHeaders ?? {})

  function save() {
    let extra: Record<string, string> | undefined
    if (extraHeadersText.trim()) {
      try {
        const parsed = JSON.parse(extraHeadersText) as unknown
        if (
          typeof parsed === 'object' &&
          parsed !== null &&
          !Array.isArray(parsed)
        ) {
          extra = parsed as Record<string, string>
          setExtraHeadersError(null)
        } else {
          setExtraHeadersError('Must be a JSON object')
          return
        }
      } catch (e) {
        setExtraHeadersError((e as Error).message)
        return
      }
    } else {
      extra = {}
    }
    patchAi({ ...draft, extraHeaders: extra })
    toast.success(t('settings.saved'))
  }

  function switchFormat(format: AiFormat) {
    const preset = PROVIDER_PRESETS[format]
    const isDefaultBase =
      draft.baseUrl === PROVIDER_PRESETS.openai.baseUrl ||
      draft.baseUrl === PROVIDER_PRESETS.anthropic.baseUrl ||
      !draft.baseUrl
    setDraft({
      ...draft,
      format,
      baseUrl: isDefaultBase ? preset.baseUrl : draft.baseUrl,
      model:
        draft.model && !isDefaultBase
          ? draft.model
          : preset.suggestedModels[0],
    })
    setFetchedModels([])
  }

  async function testConnection() {
    setTesting(true)
    setTestResult(null)
    const result = await testAiConnection({
      ...draft,
      extraHeaders: tryParseHeaders(extraHeadersText),
    })
    setTestResult({
      ok: result.ok,
      msg: result.ok
        ? `${t('settings.ai.testOk')}${result.durationMs ? ` (${result.durationMs}ms)` : ''}`
        : t('settings.ai.testFail', { error: result.message }),
    })
    setTesting(false)
  }

  async function handleFetchModels() {
    setFetchingModels(true)
    try {
      const models = await fetchModels({
        ...draft,
        extraHeaders: tryParseHeaders(extraHeadersText),
      })
      setFetchedModels(models.map((m) => m.id))
      setModelOpen(true)
      toast.success(
        t('settings.ai.modelsFetched', { count: models.length }),
      )
    } catch (e) {
      toast.error(
        t('settings.ai.modelsFetchFail', {
          error: e instanceof Error ? e.message : String(e),
        }),
      )
    } finally {
      setFetchingModels(false)
    }
  }

  const suggestedModels =
    fetchedModels.length > 0
      ? fetchedModels
      : [
          ...(PROVIDER_PRESETS[draft.format] ?? PROVIDER_PRESETS.openai)
            .suggestedModels,
        ]

  const currentPreset =
    PROVIDER_PRESETS[draft.format] ?? PROVIDER_PRESETS.openai

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>{t('settings.ai.formatLabel')}</Label>
        <ToggleGroup
          type="single"
          value={draft.format}
          onValueChange={(v) => v && switchFormat(v as AiFormat)}
          className="w-fit"
        >
          <ToggleGroupItem value="openai" className="px-3 text-xs">
            OpenAI / Compatible
          </ToggleGroupItem>
          <ToggleGroupItem value="anthropic" className="px-3 text-xs">
            Anthropic
          </ToggleGroupItem>
        </ToggleGroup>
        <p className="text-muted-foreground text-xs">
          {t('settings.ai.formatHelp')}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="baseUrl">{t('settings.ai.baseUrlLabel')}</Label>
        <Input
          id="baseUrl"
          spellCheck={false}
          autoComplete="off"
          value={draft.baseUrl}
          onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
          placeholder={currentPreset.baseUrl}
          className="font-mono"
        />
        <p className="text-muted-foreground text-xs">
          {t('settings.ai.baseUrlHelp')}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="apiKey">{t('settings.ai.apiKeyLabel')}</Label>
        <div className="relative">
          <Input
            id="apiKey"
            type={showKey ? 'text' : 'password'}
            autoComplete="off"
            spellCheck={false}
            value={draft.apiKey}
            onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
            placeholder={
              draft.format === 'anthropic' ? 'sk-ant-...' : 'sk-...'
            }
            className="pr-9 font-mono"
          />
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
            onClick={() => setShowKey((s) => !s)}
            aria-label={showKey ? 'Hide' : 'Show'}
          >
            {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <div className="space-y-2">
          <Label htmlFor="model">{t('settings.ai.modelLabel')}</Label>
          <div className="flex gap-2">
            <Popover open={modelOpen} onOpenChange={setModelOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  className="flex-1 justify-between gap-2 font-mono"
                >
                  <span className="truncate">
                    {draft.model || (
                      <span className="text-muted-foreground">
                        {t('settings.ai.modelPlaceholder')}
                      </span>
                    )}
                  </span>
                  <ChevronDown className="size-3.5 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                <Command>
                  <CommandInput
                    placeholder={t('settings.ai.modelSearchPlaceholder')}
                    onValueChange={(v) =>
                      setDraft((d) => ({ ...d, model: v }))
                    }
                    value={draft.model}
                  />
                  <CommandList>
                    <CommandEmpty className="text-muted-foreground py-2 text-center text-xs">
                      {draft.model
                        ? t('settings.ai.useCustomModel', {
                            model: draft.model,
                          })
                        : t('settings.ai.modelNoMatch')}
                    </CommandEmpty>
                    {fetchedModels.length > 0 && (
                      <CommandGroup heading={t('settings.ai.fetchedModels')}>
                        {fetchedModels.map((m) => (
                          <CommandItem
                            key={m}
                            value={m}
                            onSelect={() => {
                              setDraft({ ...draft, model: m })
                              setModelOpen(false)
                            }}
                            className="font-mono text-xs"
                          >
                            <span className="flex-1 truncate">{m}</span>
                            {draft.model === m && (
                              <Check className="size-3" />
                            )}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                    <CommandGroup
                      heading={t('settings.ai.suggestedModels')}
                    >
                      {suggestedModels
                        .filter((m) => !fetchedModels.includes(m))
                        .map((m) => (
                          <CommandItem
                            key={m}
                            value={m}
                            onSelect={() => {
                              setDraft({ ...draft, model: m })
                              setModelOpen(false)
                            }}
                            className="font-mono text-xs"
                          >
                            <span className="flex-1 truncate">{m}</span>
                            {draft.model === m && (
                              <Check className="size-3" />
                            )}
                          </CommandItem>
                        ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={!draft.baseUrl || !draft.apiKey || fetchingModels}
              onClick={() => void handleFetchModels()}
              title={t('settings.ai.fetchModels')}
            >
              <RefreshCw
                className={cn(
                  'size-3.5',
                  fetchingModels && 'animate-spin',
                )}
              />
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            {t('settings.ai.modelHelp')}
          </p>
        </div>
        <div className="space-y-2">
          <Label>{t('settings.ai.concurrencyLabel')}</Label>
          <div className="flex items-center gap-3">
            <Slider
              min={1}
              max={10}
              step={1}
              value={[draft.concurrency]}
              onValueChange={([v]) => setDraft({ ...draft, concurrency: v })}
              className="flex-1"
            />
            <span className="text-foreground font-mono text-sm tabular-nums">
              {draft.concurrency}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-md border px-3 py-2">
        <Label className="cursor-pointer" htmlFor="generateSummary">
          {t('settings.ai.generateSummaryLabel')}
        </Label>
        <Switch
          id="generateSummary"
          checked={draft.generateSummary}
          onCheckedChange={(v) => setDraft({ ...draft, generateSummary: v })}
        />
      </div>

      <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="-ml-2 gap-1">
            <ChevronDown
              className={cn(
                'size-3.5 transition-transform',
                advancedOpen && 'rotate-180',
              )}
            />
            {t('settings.ai.advanced')}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="systemPrompt">
              {t('settings.ai.systemPromptLabel')}
            </Label>
            <Textarea
              id="systemPrompt"
              value={draft.systemPrompt}
              onChange={(e) =>
                setDraft({ ...draft, systemPrompt: e.target.value })
              }
              rows={8}
              className="font-mono text-xs"
            />
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground text-xs">
                {t('settings.ai.systemPromptHelp')}
              </p>
              <Button
                variant="link"
                size="sm"
                onClick={() =>
                  setDraft({ ...draft, systemPrompt: DEFAULT_SYSTEM_PROMPT })
                }
                className="h-auto px-0 text-xs"
              >
                Reset
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="extraHeaders">
              {t('settings.ai.extraHeadersLabel')}
            </Label>
            <Textarea
              id="extraHeaders"
              value={extraHeadersText}
              onChange={(e) => {
                setExtraHeadersText(e.target.value)
                setExtraHeadersError(null)
              }}
              rows={3}
              placeholder='{"api-version": "2024-02-15-preview"}'
              className="font-mono text-xs"
            />
            <p className="text-muted-foreground text-xs">
              {t('settings.ai.extraHeadersHelp')}
            </p>
            {extraHeadersError && (
              <p className="text-destructive text-xs">{extraHeadersError}</p>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>

      {testResult && (
        <div
          className={`flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${
            testResult.ok
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
              : 'border-destructive/30 bg-destructive/10 text-destructive'
          }`}
        >
          {testResult.ok ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <XCircle className="size-4 shrink-0" />
          )}
          <span className="break-all">{testResult.msg}</span>
        </div>
      )}

      <div className="flex justify-between">
        <Button
          variant="outline"
          disabled={!draft.baseUrl || !draft.apiKey || testing}
          onClick={() => void testConnection()}
        >
          {testing && <Loader2 className="size-4 animate-spin" />}
          {t('settings.ai.test')}
        </Button>
        <Button disabled={!dirty} onClick={save}>
          {t('settings.save')}
        </Button>
      </div>
    </div>
  )
}

function tryParseHeaders(text: string): Record<string, string> | undefined {
  if (!text.trim()) return undefined
  try {
    const parsed = JSON.parse(text) as unknown
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      !Array.isArray(parsed)
    ) {
      return parsed as Record<string, string>
    }
  } catch {}
  return undefined
}
