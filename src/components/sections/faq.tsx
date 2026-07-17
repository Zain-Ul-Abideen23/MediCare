'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, HelpCircle, Mail, Send, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/shared/page-header'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const faqs = [
  {
    q: 'How do I book an appointment?',
    a: 'Simply create a free patient account, browse our doctors by specialty or name, pick an available date and time slot, choose online or clinic visit, and confirm. You will receive an appointment number instantly and a notification once the doctor confirms.',
  },
  {
    q: 'Is there any payment required to book?',
    a: 'No. Booking is completely free. Consultation fees are paid directly at the clinic (or handled separately for online follow-ups). MediCare does not process any payments — we only facilitate the appointment.',
  },
  {
    q: 'Can I cancel or reschedule my appointment?',
    a: 'Yes. From your patient dashboard, you can cancel any pending or confirmed appointment with one click. Doctors can also reschedule appointments and will notify you with the new date and time.',
  },
  {
    q: 'What is a priority appointment?',
    a: 'If you have an urgent medical concern, you can request a priority appointment directly from a doctor\'s profile. Include your preferred date/time and urgency level. The doctor will review and approve, reject, or propose a reschedule. Note: priority appointments may incur additional consultation charges at the clinic.',
  },
  {
    q: 'How do I know if a doctor is qualified?',
    a: 'Every doctor on MediCare is verified. Each profile shows their qualifications, years of experience, languages spoken, expertise areas, and patient reviews. Doctors are also reviewed by our admin team before activation.',
  },
  {
    q: 'What happens after my appointment?',
    a: 'Once the doctor marks your appointment as completed, you will be invited to leave a review. Your visit summary and any doctor notes appear in your patient dashboard under "Past appointments".',
  },
  {
    q: 'Can I choose between online and clinic visits?',
    a: 'Yes — depending on the service. Most services support both online video consultations and in-person clinic visits. The available options are shown during the booking flow.',
  },
  {
    q: 'How do I become a doctor on MediCare?',
    a: 'Sign up as a doctor, fill in your specialty, qualifications, and clinic details. Your account will be reviewed by our admin team. Once approved, your profile goes live and patients can start booking with you.',
  },
]

export function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  const [email, setEmail] = useState('')
  const [subscribing, setSubscribing] = useState(false)

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setSubscribing(true)
    setTimeout(() => {
      toast.success('Subscribed! Watch your inbox for health tips and updates.')
      setEmail('')
      setSubscribing(false)
    }, 800)
  }

  return (
    <section className="relative py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <PageHeader
          badge="FAQ"
          title="Questions?"
          highlight="Answered."
          subtitle="Everything you need to know about booking and managing your appointments."
        />

        <div className="mt-12 space-y-3">
          {faqs.map((f, i) => {
            const open = openIdx === i
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  'overflow-hidden rounded-xl border bg-card transition-all',
                  open ? 'border-primary/40 shadow-md' : 'hover:border-primary/30'
                )}
              >
                <button
                  onClick={() => setOpenIdx(open ? null : i)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left sm:p-5"
                  aria-expanded={open}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors',
                      open ? 'gradient-medical text-white' : 'bg-primary/10 text-primary'
                    )}>
                      <HelpCircle className="size-5" />
                    </div>
                    <span className="font-semibold text-sm sm:text-base">{f.q}</span>
                  </div>
                  <ChevronDown className={cn('size-5 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180 text-primary')} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="px-4 pb-4 pl-16 pr-12 text-sm text-muted-foreground leading-relaxed sm:px-5 sm:pb-5">
                        {f.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>

        {/* Newsletter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/5 to-accent/30 p-6 sm:p-8"
        >
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <Mail className="size-5 text-primary" />
                <h3 className="text-lg font-semibold">Stay healthy, stay informed</h3>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Get health tips, new doctor announcements, and platform updates. No spam, ever.
              </p>
            </div>
            <form onSubmit={subscribe} className="flex w-full max-w-md gap-2 sm:w-auto">
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background"
              />
              <Button type="submit" disabled={subscribing} className="gradient-medical text-white gap-2 shrink-0">
                {subscribing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                Subscribe
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
