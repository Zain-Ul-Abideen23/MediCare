'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Calendar, Play, Shield, Star, Users, Activity, Stethoscope, Heart, Brain } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/lib/store'
import { AnimatedCounter } from '@/components/shared/animated-counter'

const stats = [
  { icon: Users, label: 'Happy Patients', value: 50, suffix: 'K+' },
  { icon: Stethoscope, label: 'Expert Doctors', value: 120, suffix: '+' },
  { icon: Star, label: 'Avg. Rating', value: 4.9, suffix: '', decimals: 1 },
  { icon: Activity, label: 'Specialties', value: 10, suffix: '+' },
]

const floatingIcons = [
  { Icon: Heart, className: 'top-[15%] left-[8%] text-rose-500/70', delay: 0 },
  { Icon: Brain, className: 'top-[25%] right-[10%] text-violet-500/70', delay: 0.5 },
  { Icon: Activity, className: 'bottom-[20%] left-[12%] text-emerald-500/70', delay: 1 },
  { Icon: Stethoscope, className: 'bottom-[30%] right-[8%] text-teal-500/70', delay: 1.5 },
]

export function Hero() {
  const { openAuth, user } = useAppStore()
  const router = useRouter()

  const handleBook = () => {
    if (!user) openAuth('register')
    else router.push('/doctors')
  }

  const handleMeetDoctors = () => {
    router.push('/doctors')
  }

  return (
    <section id="home" className="relative overflow-hidden gradient-hero">
      {/* Animated background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-24 -left-24 size-96 rounded-full bg-primary/20 blur-3xl"
          animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-32 -right-24 size-[28rem] rounded-full bg-emerald-400/20 blur-3xl"
          animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-1/3 right-1/4 size-72 rounded-full bg-cyan-400/15 blur-3xl"
          animate={{ x: [0, 30, 0], y: [0, -40, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary"
            >
              <span className="flex size-2 items-center justify-center">
                <span className="absolute size-2 animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="size-2 rounded-full bg-emerald-500" />
              </span>
              Trusted by 50,000+ patients
            </motion.div>

            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Your Health,
              <br />
              <span className="text-gradient-medical">Our Priority.</span>
            </h1>

            <p className="mt-5 max-w-lg text-lg text-muted-foreground leading-relaxed">
              Book appointments with verified specialists across 10+ medical fields.
              Seamless scheduling, priority care, and a healthier you — all in one place.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                onClick={handleBook}
                className="gradient-medical text-white hover:opacity-90 shadow-medical gap-2 px-6 cursor-pointer"
              >
                <Calendar className="size-5" />
                Book Appointment
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleMeetDoctors}
                className="gap-2 px-6 bg-background/60 backdrop-blur cursor-pointer"
              >
                <Play className="size-4" />
                Meet Our Doctors
              </Button>
            </div>

            <div className="mt-10 flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <img
                    key={i}
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=hero${i}&backgroundColor=b6e3f4,c0aede,d1f4e3,ffd5dc`}
                    alt="patient"
                    className="size-10 rounded-full border-2 border-background bg-muted"
                  />
                ))}
              </div>
              <div className="text-sm">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-muted-foreground">Rated 4.9/5 by 2,400+ patients</p>
              </div>
            </div>
          </motion.div>

          {/* Right visual */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative"
          >
            <div className="relative mx-auto aspect-square max-w-md">
              {/* Main illustration card */}
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 overflow-hidden rounded-3xl gradient-medical shadow-medical"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
                <div className="relative flex aspect-square items-center justify-center p-8">
                  {/* Stylized doctor illustration using SVG composition */}
                  <svg viewBox="0 0 200 200" className="size-full drop-shadow-xl">
                    {/* Background circle */}
                    <circle cx="100" cy="100" r="90" fill="white" fillOpacity="0.15" />
                    <circle cx="100" cy="100" r="70" fill="white" fillOpacity="0.2" />
                    {/* Body / coat */}
                    <path d="M 60 200 L 60 140 Q 60 110 100 110 Q 140 110 140 140 L 140 200 Z" fill="white" />
                    {/* Coat collar */}
                    <path d="M 80 115 L 100 130 L 120 115 L 120 140 L 80 140 Z" fill="#e6f7f5" />
                    {/* Stethoscope */}
                    <path d="M 85 130 Q 80 145 85 160 Q 90 168 100 168" stroke="#0d9488" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <circle cx="100" cy="172" r="6" fill="#0d9488" />
                    {/* Head */}
                    <circle cx="100" cy="85" r="28" fill="#fcd9b8" />
                    {/* Hair */}
                    <path d="M 72 80 Q 72 60 100 58 Q 128 60 128 80 L 128 72 Q 128 50 100 50 Q 72 50 72 72 Z" fill="#3b2820" />
                    {/* Eyes */}
                    <circle cx="91" cy="86" r="2.5" fill="#1f2937" />
                    <circle cx="109" cy="86" r="2.5" fill="#1f2937" />
                    {/* Smile */}
                    <path d="M 92 98 Q 100 104 108 98" stroke="#1f2937" strokeWidth="2" fill="none" strokeLinecap="round" />
                    {/* Cross badge */}
                    <circle cx="140" cy="145" r="14" fill="#ef4444" />
                    <rect x="137" y="138" width="6" height="14" fill="white" rx="1" />
                    <rect x="133" y="142" width="14" height="6" fill="white" rx="1" />
                  </svg>
                </div>
              </motion.div>

              {/* Floating stat cards */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                className="absolute -left-4 top-1/4 z-20 glass rounded-2xl border border-border/60 p-3 shadow-medical"
              >
                <div className="flex items-center gap-2">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
                    <Shield className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Verified</p>
                    <p className="text-sm font-bold">HIPAA Secure</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute -right-4 top-1/2 z-20 glass rounded-2xl border border-border/60 p-3 shadow-medical"
              >
                <div className="flex items-center gap-2">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300">
                    <Calendar className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Next slot</p>
                    <p className="text-sm font-bold">Today 3:30 PM</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                className="absolute -bottom-4 left-1/4 z-20 glass rounded-2xl border border-border/60 p-3 shadow-medical"
              >
                <div className="flex items-center gap-2">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
                    <Heart className="size-5 fill-current" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Heart rate</p>
                    <p className="text-sm font-bold">72 bpm</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating medical icons */}
              {floatingIcons.map(({ Icon, className, delay }, i) => (
                <motion.div
                  key={i}
                  className={`absolute ${className} z-0`}
                  animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay }}
                >
                  <div className="glass rounded-2xl border border-border/40 p-3">
                    <Icon className="size-6" />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-16 grid grid-cols-2 gap-4 rounded-2xl border border-border/60 glass p-6 sm:mt-20 sm:grid-cols-4"
        >
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.08 }}
              className="flex items-center gap-3"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="size-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  <AnimatedCounter value={s.value} suffix={s.suffix} decimals={s.decimals || 0} />
                </p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
