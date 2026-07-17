'use client'

import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, Languages, Award, Eye, SlidersHorizontal, X, Star, Users } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/shared/avatar'
import { Stars } from '@/components/shared/stars'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { PageHeader } from '@/components/shared/page-header'
import { SPECIALTIES } from '@/lib/constants'
import { cn } from '@/lib/utils'

const LANGUAGES = ['English', 'Spanish', 'French', 'Mandarin', 'Hindi', 'Italian', 'Korean', 'Portuguese', 'Gujarati', 'Igbo']

export function Doctors() {
  const { openDoctorProfile, user, openAuth } = useAppStore()
  const [search, setSearch] = useState('')
  const [specialty, setSpecialty] = useState('all')
  const [language, setLanguage] = useState('all')
  const [minRating, setMinRating] = useState('0')
  const [minExp, setMinExp] = useState('0')
  const [sortBy, setSortBy] = useState('rating')
  const [showFilters, setShowFilters] = useState(false)

  const { data } = useQuery({
    queryKey: ['doctors', { search, specialty }],
    queryFn: () => api.getDoctors({ search, specialty }),
  })
  const doctors = data?.doctors ?? []

  const filtered = useMemo(() => {
    let list = [...doctors]
    if (language !== 'all') {
      list = list.filter((d) => d.languages.some((l) => l.toLowerCase() === language.toLowerCase()))
    }
    const mr = Number(minRating)
    if (mr > 0) list = list.filter((d) => d.rating >= mr)
    const me = Number(minExp)
    if (me > 0) list = list.filter((d) => d.experienceYears >= me)
    // sort
    list.sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating
      if (sortBy === 'experience') return b.experienceYears - a.experienceYears
      if (sortBy === 'patients') return b.totalPatients - a.totalPatients
      if (sortBy === 'fee-low') return a.consultationFee - b.consultationFee
      if (sortBy === 'fee-high') return b.consultationFee - a.consultationFee
      return 0
    })
    return list
  }, [doctors, language, minRating, minExp, sortBy])

  const activeFilters = (specialty !== 'all' ? 1 : 0) + (language !== 'all' ? 1 : 0) + (minRating !== '0' ? 1 : 0) + (minExp !== '0' ? 1 : 0)
  const clearFilters = () => {
    setSpecialty('all'); setLanguage('all'); setMinRating('0'); setMinExp('0'); setSortBy('rating')
  }

  return (
    <section className="relative py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageHeader
          badge="Meet our team"
          title="World-class"
          highlight="specialists"
          subtitle="Board-certified doctors, each leaders in their field. Find the right match for your care."
        />

        {/* Filters */}
        <div className="mt-10 rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, specialty, or expertise…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={specialty} onValueChange={setSpecialty}>
              <SelectTrigger className="sm:w-56">
                <SelectValue placeholder="All specialties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All specialties</SelectItem>
                {SPECIALTIES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant={showFilters ? 'default' : 'outline'}
              onClick={() => setShowFilters((v) => !v)}
              className="gap-2 shrink-0"
            >
              <SlidersHorizontal className="size-4" />
              Filters
              {activeFilters > 0 && (
                <span className="ml-0.5 flex size-5 items-center justify-center rounded-full bg-primary-foreground/20 text-[10px] font-bold">
                  {activeFilters}
                </span>
              )}
            </Button>
          </div>

          {/* Advanced filters */}
          <AnimatePresence initial={false}>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="mt-4 grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <Label className="mb-1.5 text-xs flex items-center gap-1.5"><Languages className="size-3.5" /> Language</Label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Any language</SelectItem>
                        {LANGUAGES.map((l) => (
                          <SelectItem key={l} value={l}>{l}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1.5 text-xs flex items-center gap-1.5"><Star className="size-3.5" /> Min rating</Label>
                    <Select value={minRating} onValueChange={setMinRating}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Any rating</SelectItem>
                        <SelectItem value="4">4.0+ stars</SelectItem>
                        <SelectItem value="4.5">4.5+ stars</SelectItem>
                        <SelectItem value="4.8">4.8+ stars</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1.5 text-xs flex items-center gap-1.5"><Award className="size-3.5" /> Min experience</Label>
                    <Select value={minExp} onValueChange={setMinExp}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Any experience</SelectItem>
                        <SelectItem value="5">5+ years</SelectItem>
                        <SelectItem value="10">10+ years</SelectItem>
                        <SelectItem value="15">15+ years</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1.5 text-xs flex items-center gap-1.5"><Users className="size-3.5" /> Sort by</Label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rating">Highest rated</SelectItem>
                        <SelectItem value="experience">Most experienced</SelectItem>
                        <SelectItem value="patients">Most patients</SelectItem>
                        <SelectItem value="fee-low">Lowest fee</SelectItem>
                        <SelectItem value="fee-high">Highest fee</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {activeFilters > 0 && (
                  <div className="mt-3 flex items-center justify-end">
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1.5 text-muted-foreground">
                      <X className="size-3.5" /> Clear all filters
                    </Button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{filtered.length}</span> of {doctors.length} doctors
          </p>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed py-16 text-center">
            <Search className="mx-auto size-10 text-muted-foreground/40" />
            <p className="mt-3 text-muted-foreground">No doctors match your filters.</p>
            <Button variant="outline" onClick={clearFilters} className="mt-4 gap-2">
              <X className="size-4" /> Clear filters
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((d, i) => (
              <motion.div
                key={d.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.3) }}
                whileHover={{ y: -6 }}
                className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all hover:shadow-medical hover:border-primary/30"
              >
                {/* gradient header */}
                <div className="relative h-20 gradient-medical">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/15 to-transparent" />
                  <div className="absolute -bottom-8 left-5">
                    <Avatar src={d.avatarUrl} name={d.name} size={64} className="border-4 border-card shadow-md" />
                  </div>
                  <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium text-white backdrop-blur">
                    <Stars rating={d.rating} size={11} />
                    <span className="ml-1">{d.rating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-10">
                  <h3 className="font-semibold text-base">{d.name}</h3>
                  <p className="text-sm text-primary font-medium">{d.specialty}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {d.expertise.slice(0, 2).map((e) => (
                      <span key={e} className="rounded-full bg-accent px-2 py-0.5 text-xs text-accent-foreground">
                        {e}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Award className="size-3.5 text-primary" />
                      {d.experienceYears} years experience
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Languages className="size-3.5 text-primary" />
                      {d.languages.slice(0, 3).join(', ')}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-primary" />
                      <span className="truncate">{d.clinicAddress.split(',')[0]}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Consultation</p>
                      <p className="text-sm font-bold">${d.consultationFee}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Patients</p>
                      <p className="text-sm font-bold">{d.totalPatients.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-1.5"
                      onClick={() => openDoctorProfile(d.id)}
                    >
                      <Eye className="size-3.5" /> Profile
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 gradient-medical text-white gap-1.5"
                      onClick={() => {
                        if (!user) openAuth('register')
                        else openDoctorProfile(d.id)
                      }}
                    >
                      Book
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
