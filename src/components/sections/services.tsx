'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Clock, Video, MapPin } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/shared/page-header'
import { cn } from '@/lib/utils'

export function Services() {
  const { data } = useQuery({ queryKey: ['services'], queryFn: api.getServices })
  const services = data?.services ?? []

  return (
    <section className="relative py-12 sm:py-16 bg-gradient-to-b from-transparent via-accent/20 to-transparent">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageHeader
          badge="Our services"
          title="Comprehensive"
          highlight="medical care"
          subtitle="From routine checkups to specialist consultations — we have you covered."
        />

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-6 shadow-sm transition-all hover:shadow-medical hover:border-primary/30"
            >
              <div className="flex items-start justify-between">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-accent text-3xl">
                  {s.icon}
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground capitalize">
                  {s.category}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-semibold">{s.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-2">{s.description}</p>

              <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="size-3.5" />
                  {s.durationMinutes} min
                </span>
                <span className="flex items-center gap-1.5">
                  {s.consultationType === 'online' ? (
                    <><Video className="size-3.5" /> Online only</>
                  ) : s.consultationType === 'clinic' ? (
                    <><MapPin className="size-3.5" /> Clinic only</>
                  ) : (
                    <><Video className="size-3.5" /> Online & Clinic</>
                  )}
                </span>
              </div>

              <a
                href="/doctors"
                className={cn(
                  'mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary cursor-pointer',
                  'transition-all group-hover:gap-2'
                )}
              >
                Find doctors <ArrowRight className="size-4" />
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
