'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'

export function Avatar({
  src,
  name,
  size = 40,
  className,
}: {
  src?: string | null
  name?: string
  size?: number
  className?: string
}) {
  const initials = (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase()

  if (src) {
    return (
       
      <img
        src={src}
        alt={name || 'avatar'}
        width={size}
        height={size}
        className={cn('rounded-full object-cover bg-muted', className)}
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-primary text-primary-foreground font-semibold',
        className
      )}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials || '?'}
    </div>
  )
}
