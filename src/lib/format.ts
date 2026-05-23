export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`
  return String(n)
}

export function formatRelativeTime(
  iso: string,
  locale = 'en',
): string {
  const ts = new Date(iso).getTime()
  if (!Number.isFinite(ts)) return ''
  const diff = Date.now() - ts
  const sec = Math.round(diff / 1000)
  const min = Math.round(sec / 60)
  const hour = Math.round(min / 60)
  const day = Math.round(hour / 24)
  const month = Math.round(day / 30)
  const year = Math.round(day / 365)

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  if (sec < 60) return rtf.format(-sec, 'second')
  if (min < 60) return rtf.format(-min, 'minute')
  if (hour < 24) return rtf.format(-hour, 'hour')
  if (day < 30) return rtf.format(-day, 'day')
  if (month < 12) return rtf.format(-month, 'month')
  return rtf.format(-year, 'year')
}

export function formatDateTime(iso: string, locale = 'en'): string {
  const d = new Date(iso)
  if (!Number.isFinite(d.getTime())) return ''
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d)
}
