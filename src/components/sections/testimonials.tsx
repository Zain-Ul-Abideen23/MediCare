'use client'

import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Avatar } from '@/components/shared/avatar'
import { Stars } from '@/components/shared/stars'
import { PageHeader } from '@/components/shared/page-header'

export function Testimonials() {
  const { data } = useQuery({ queryKey: ['doctors-all'], queryFn: () => api.getDoctors() })
  const doctors = (data?.doctors ?? []).slice(0, 3)

  const testimonials = [
    {
      name: 'John Smith',
      role: 'Cardiology patient',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John+Smith&backgroundColor=b6e3f4',
      rating: 5,
      text: 'Booking my appointment took less than two minutes. Dr. Carter was incredible — he explained everything clearly and put me completely at ease. The whole experience was seamless.',
    },
    {
      name: 'Maria Garcia',
      role: 'Pediatrics patient',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria+Garcia&backgroundColor=ffd5dc',
      rating: 5,
      text: 'As a busy mom, I love how easy it is to book appointments for my kids. The reminders are helpful and the doctors are wonderful with children. Highly recommend MediCare!',
    },
    {
      name: 'Liam Johnson',
      role: 'Dermatology patient',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Liam+Johnson&backgroundColor=d1f4e3',
      rating: 5,
      text: 'I had a skin issue that had been bothering me for months. Within a week of using MediCare, I had a diagnosis and treatment plan. The platform is intuitive and the care is top-notch.',
    },
  ]

  return (
    <section className="relative py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageHeader
          badge="Patient stories"
          title="Loved by"
          highlight="thousands"
          subtitle="Real experiences from real patients who found better care with us."
        />

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative rounded-2xl border border-border/60 bg-card p-6 shadow-sm transition-shadow hover:shadow-medical"
            >
              <Quote className="absolute right-4 top-4 size-10 text-primary/10" fill="currentColor" />
              <Stars rating={t.rating} size={16} />
              <p className="mt-4 text-sm leading-relaxed text-foreground/90">"{t.text}"</p>
              <div className="mt-6 flex items-center gap-3 border-t border-border/60 pt-4">
                <Avatar src={t.avatar} name={t.name} size={40} />
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Top doctors strip */}
        {doctors.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-16 rounded-2xl border border-border/60 bg-gradient-to-br from-primary/5 to-accent/30 p-6 sm:p-8"
          >
            <h3 className="text-center text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Featured specialists
            </h3>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
              {doctors.map((d) => (
                <div key={d.id} className="flex items-center gap-3">
                  <Avatar src={d.avatarUrl} name={d.name} size={48} />
                  <div>
                    <p className="text-sm font-semibold">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.specialty} · ⭐ {d.rating.toFixed(1)}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}
