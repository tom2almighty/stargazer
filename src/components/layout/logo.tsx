import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="bg-foreground text-background flex size-7 items-center justify-center rounded-md">
        <Star className="size-4 fill-current" />
      </div>
      <span className="font-mono text-sm font-medium tracking-tight">
        stargazer
      </span>
    </div>
  )
}
