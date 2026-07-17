'use client'

import { motion } from 'framer-motion'
import { Calendar, ShieldCheck, Video, Zap, Award, Clock } from 'lucide-react'

const features = [
  {
    icon: Calendar,
    title: 'Easy Appointment',
    desc: 'Book in under 60 seconds. Pick your doctor, date, and time — done.',
    color: 'from-teal-500 to-cyan-500',
  },
  {
    icon: Award,
    title: 'Expert Doctors',
    desc: 'Every physician is verified and credentialed across 10+ specialties.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Records',
    desc: 'HIPAA-grade encryption keeps your medical history private and safe.',
    color: 'from-cyan-500 to-sky-500',
  },
  {
    icon: Video,
    title: 'Online Consultation',
    desc: 'Prefer to stay home? Choose video visits for select specialties.',
    color: 'from-violet-500 to-purple-500',
  },
  {
    icon: Zap,
    title: 'Fast Scheduling',
    desc: 'Real-time availability means no waiting on callbacks or phone tag.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: Clock,
    title: 'Priority Care',
    desc: 'Urgent? Request a priority appointment and get seen faster.',
    color: 'from-rose-500 to-pink-500',
  },
]

export function Features() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
            Why choose us
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Healthcare made <span className="text-gradient-medical">effortless</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Everything you need to manage your health, in one beautifully simple platform.
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6 }}
              className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-6 shadow-sm transition-all hover:shadow-medical"
            >
              <div className={`absolute -right-8 -top-8 size-32 rounded-full bg-gradient-to-br ${f.color} opacity-10 transition-transform group-hover:scale-150`} />
              <div className={`relative inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} text-white shadow-lg`}>
                <f.icon className="size-6" />
              </div>
              <h3 className="relative mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="relative mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
