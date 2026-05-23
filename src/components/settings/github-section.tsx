import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, CheckCircle2, XCircle, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { useSettings } from '@/lib/store'
import { fetchAuthenticatedUser, maskToken } from '@/lib/github'

export function GithubSection() {
  const { t } = useTranslation()
  const settings = useSettings((s) => s.settings)
  const patchSettings = useSettings((s) => s.patchSettings)
  const [pat, setPat] = useState(settings.github.pat)
  const [show, setShow] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{
    ok: boolean
    msg: string
  } | null>(null)
  const [howToOpen, setHowToOpen] = useState(false)

  const dirty = pat !== settings.github.pat

  function save() {
    patchSettings({ github: { pat: pat.trim() } })
  }

  async function testConnection() {
    setTesting(true)
    setTestResult(null)
    try {
      const user = await fetchAuthenticatedUser(pat.trim())
      setTestResult({
        ok: true,
        msg: t('settings.github.testOk', { login: user.login }),
      })
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setTestResult({
        ok: false,
        msg: t('settings.github.testFail', { error: msg }),
      })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="pat">{t('settings.github.patLabel')}</Label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              id="pat"
              type={show ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              placeholder={t('settings.github.patPlaceholder')}
              value={pat}
              onChange={(e) => setPat(e.target.value)}
              className="pr-9 font-mono"
            />
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? 'Hide' : 'Show'}
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <Button
            variant="outline"
            disabled={!pat.trim() || testing}
            onClick={() => void testConnection()}
          >
            {testing ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {t('settings.github.testing')}
              </>
            ) : (
              t('settings.github.test')
            )}
          </Button>
        </div>
        <p className="text-muted-foreground text-xs">
          {t('settings.github.patHelp')}
        </p>
        {settings.github.pat && !dirty && (
          <p className="text-muted-foreground font-mono text-xs">
            {t('header.synced')}: {maskToken(settings.github.pat)}
          </p>
        )}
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
            <span>{testResult.msg}</span>
          </div>
        )}
      </div>

      <Collapsible open={howToOpen} onOpenChange={setHowToOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="-ml-2">
            {t('settings.github.howTo')}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="text-muted-foreground space-y-1 pt-2 text-xs">
          {(t('settings.github.howToSteps', { returnObjects: true }) as string[]).map(
            (step, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-foreground font-mono">{i + 1}.</span>
                <span>{step}</span>
              </div>
            ),
          )}
        </CollapsibleContent>
      </Collapsible>

      <div className="flex justify-end">
        <Button disabled={!dirty} onClick={save}>
          {t('settings.save')}
        </Button>
      </div>
    </div>
  )
}
