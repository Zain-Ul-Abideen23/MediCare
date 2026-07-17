'use client'

import { cn } from '@/lib/utils'
import { STATUS_META, URGENCY_META } from '@/lib/constants'

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const meta = STATUS_META[status] || { label: status, color: 'text-muted-foreground', bg: 'bg-muted' }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        meta.color,
        meta.bg,
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {meta.label}
    </span>
  )
}

export function UrgencyBadge({ level, className }: { level: string; className?: string }) {
  const meta = URGENCY_META[level] || { label: level, color: 'text-muted-foreground', bg: 'bg-muted' }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        meta.color,
        meta.bg,
        className
      )}
    >
      {meta.label}
    </span>
  )
}
