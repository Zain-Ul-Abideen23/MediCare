'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export function PageHeader({
  badge,
  title,
  highlight,
  subtitle,
  className,
}: {
  badge: string
  title: string
  highlight?: string
  subtitle?: string
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn('mx-auto max-w-2xl text-center px-4', className)}
    >
      <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
        {badge}
      </span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
        {title} {highlight && <span className="text-gradient-medical">{highlight}</span>}
      </h1>
      {subtitle && (
        <p className="mt-4 text-lg text-muted-foreground">{subtitle}</p>
      )}
    </motion.div>
  )
}
