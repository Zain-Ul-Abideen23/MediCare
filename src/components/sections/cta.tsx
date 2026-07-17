'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Calendar, Phone, ArrowRight, ShieldCheck, Clock, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/lib/store'

export function CTA() {
  const { openAuth, user } = useAppStore()
  const router = useRouter()
  const onBook = () => {
    if (!user) openAuth('register')
    else router.push('/doctors')
  }
  return (
    <section className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl gradient-medical px-6 py-12 shadow-medical sm:px-12 sm:py-14"
        >
          {/* decorative */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -right-20 -top-20 size-72 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-20 -left-20 size-80 rounded-full bg-white/10 blur-2xl" />
            <svg className="absolute right-8 top-8 size-24 text-white/10" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L13.09 8.26L19 7L14.74 11.74L21 12L14.74 12.26L19 17L13.09 15.74L12 22L10.91 15.74L5 17L9.26 12.26L3 12L9.26 11.74L5 7L10.91 8.26L12 2Z" />
            </svg>
          </div>

          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center">
            {/* Left: text + buttons */}
            <div className="text-center lg:text-left text-white">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to take charge of your health?
              </h2>
              <p className="mt-4 text-lg text-white/90">
                Join 50,000+ patients who book smarter healthcare with MediCare. Your first appointment is just a click away.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                <Button
                  size="lg"
                  onClick={onBook}
                  className="bg-white text-primary hover:bg-white/90 gap-2 px-6 shadow-lg cursor-pointer"
                >
                  <Calendar className="size-5" /> Book appointment
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 bg-white/10 text-white hover:bg-white/20 gap-2 px-6 backdrop-blur cursor-pointer"
                >
                  <Phone className="size-4" /> Talk to us
                  <ArrowRight className="size-4" />
                </Button>
              </div>
              <p className="mt-4 text-xs text-white/70">
                No payment required for booking. Consultation fees are paid directly at the clinic.
              </p>
            </div>

            {/* Right: trust badges */}
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white/10 backdrop-blur p-4 text-center text-white">
                <ShieldCheck className="mx-auto size-7 mb-2" />
                <p className="text-xl font-bold">HIPAA</p>
                <p className="text-xs text-white/70">Secure</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur p-4 text-center text-white">
                <Clock className="mx-auto size-7 mb-2" />
                <p className="text-xl font-bold">24/7</p>
                <p className="text-xs text-white/70">Booking</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur p-4 text-center text-white">
                <Users className="mx-auto size-7 mb-2" />
                <p className="text-xl font-bold">50K+</p>
                <p className="text-xs text-white/70">Patients</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
