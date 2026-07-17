'use client'

import { motion } from 'framer-motion'
import { UserPlus, Search, CalendarCheck, Stethoscope } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'

const steps = [
  {
    icon: UserPlus,
    title: 'Create your account',
    desc: 'Sign up as a patient in seconds. Your information is encrypted and secure.',
    step: '01',
  },
  {
    icon: Search,
    title: 'Find your doctor',
    desc: 'Filter by specialty, language, rating, or availability to find the perfect match.',
    step: '02',
  },
  {
    icon: CalendarCheck,
    title: 'Book a slot',
    desc: 'Pick an available date and time that works for you. Get instant confirmation.',
    step: '03',
  },
  {
    icon: Stethoscope,
    title: 'Visit & get care',
    desc: 'Attend your appointment at the clinic or online. Receive follow-up notes after.',
    step: '04',
  },
]

export function HowItWorks() {
  return (
    <section className="relative py-12 sm:py-16 bg-gradient-to-b from-transparent via-accent/20 to-transparent">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageHeader
          badge="How it works"
          title="Four simple steps to"
          highlight="better health"
          subtitle="No phone calls. No waiting rooms. Just seamless care when you need it."
        />

        <div className="relative mt-16">
          {/* connector line */}
          <div className="absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent lg:block" />

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="relative text-center"
              >
                <div className="relative mx-auto flex size-24 items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-primary/10" />
                  <div className="absolute inset-2 rounded-full bg-primary/5" />
                  <div className="relative flex size-16 items-center justify-center rounded-full gradient-medical text-white shadow-medical">
                    <s.icon className="size-7" />
                  </div>
                  <span className="absolute -right-1 -top-1 flex size-7 items-center justify-center rounded-full bg-card text-xs font-bold text-primary shadow-md ring-1 ring-border">
                    {s.step}
                  </span>
                </div>
                <h3 className="mt-5 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
