'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Plus, Pencil, Trash2, Loader2, Stethoscope, Clock, Video, MapPin,
  CheckCircle2, XCircle, Search, Users, Calendar,
} from 'lucide-react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const EMOJI_OPTIONS = ['🩺', '❤️', '🧠', '👶', '🦴', '✨', '👂', '🌸', '🦷', '🚑', '👁️', '🫁', '💊', '🔬', '💪', '🧬']
const CATEGORIES = ['general', 'specialist', 'diagnostic', 'emergency', 'wellness']

interface ServiceFormData {
  name: string
  description: string
  icon: string
  durationMinutes: number
  consultationType: string
  category: string
}

const emptyForm: ServiceFormData = {
  name: '',
  description: '',
  icon: '🩺',
  durationMinutes: 30,
  consultationType: 'both',
  category: 'general',
}

export function AdminServicesTab() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<{ id: string | null; form: ServiceFormData } | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-services'],
    queryFn: () => api.getAdminServices(),
  })
  const services = data?.services ?? []

  const filtered = services.filter((s: any) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.category.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => setEditing({ id: null, form: emptyForm })
  const openEdit = (s: any) => setEditing({
    id: s.id,
    form: {
      name: s.name,
      description: s.description,
      icon: s.icon,
      durationMinutes: s.durationMinutes,
      consultationType: s.consultationType,
      category: s.category,
    },
  })

  const save = async () => {
    if (!editing) return
    if (editing.form.name.length < 2) return toast.error('Name must be at least 2 characters')
    if (editing.form.description.length < 10) return toast.error('Description must be at least 10 characters')
    setSaving(true)
    try {
      if (editing.id) {
        await api.updateService(editing.id, editing.form)
        toast.success('Service updated')
      } else {
        await api.createService(editing.form)
        toast.success('Service created')
      }
      setEditing(null)
      qc.invalidateQueries({ queryKey: ['admin-services'] })
      qc.invalidateQueries({ queryKey: ['services'] })
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      const r = await api.deleteService(deleting)
      toast.success(r.softDeleted ? 'Service deactivated (has existing appointments)' : 'Service deleted')
      qc.invalidateQueries({ queryKey: ['admin-services'] })
      qc.invalidateQueries({ queryKey: ['services'] })
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    } finally {
      setDeleting(null)
    }
  }

  const toggleActive = async (s: any) => {
    try {
      await api.updateService(s.id, { active: !s.active })
      toast.success(s.active ? 'Service deactivated' : 'Service activated')
      qc.invalidateQueries({ queryKey: ['admin-services'] })
      qc.invalidateQueries({ queryKey: ['services'] })
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Stethoscope className="size-4 text-primary" /> Services management
          </CardTitle>
          <Button onClick={openCreate} className="gradient-medical text-white gap-2">
            <Plus className="size-4" /> Add service
          </Button>
        </div>
        <div className="mt-3 relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search services…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">No services found.</div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s: any, i: number) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.2) }}
                className={cn(
                  'group relative overflow-hidden rounded-xl border bg-card p-4 transition-all hover:shadow-md',
                  !s.active && 'opacity-60'
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent text-2xl">
                    {s.icon}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(s)}
                      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleting(s.id)}
                      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/30 transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="mt-3 font-semibold text-sm">{s.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">{s.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1 rounded-md bg-muted/50 px-1.5 py-0.5">
                    <Clock className="size-3" /> {s.durationMinutes}m
                  </span>
                  <span className="flex items-center gap-1 rounded-md bg-muted/50 px-1.5 py-0.5">
                    {s.consultationType === 'online' ? <><Video className="size-3" /> Online</> :
                     s.consultationType === 'clinic' ? <><MapPin className="size-3" /> Clinic</> :
                     <><Video className="size-3" /> Both</>}
                  </span>
                  <span className="rounded-md bg-muted/50 px-1.5 py-0.5 capitalize">{s.category}</span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t pt-3">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Users className="size-3" /> {s.doctorCount}</span>
                    <span className="flex items-center gap-1"><Calendar className="size-3" /> {s.appointmentCount}</span>
                  </div>
                  <button
                    onClick={() => toggleActive(s)}
                    className={cn(
                      'flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors',
                      s.active
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {s.active ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
                    {s.active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Create/Edit Dialog */}
      {editing && (
        <Dialog open onOpenChange={(o) => !o && setEditing(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editing.id ? 'Edit service' : 'Create new service'}</DialogTitle>
              <DialogDescription>
                {editing.id ? 'Update the service details below.' : 'Add a new medical service to your catalog.'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto scrollbar-thin pr-1">
              <div>
                <Label className="mb-1.5">Icon</Label>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJI_OPTIONS.map((e) => (
                    <button
                      key={e}
                      onClick={() => setEditing({ ...editing, form: { ...editing.form, icon: e } })}
                      className={cn(
                        'flex size-10 items-center justify-center rounded-lg border text-xl transition-all',
                        editing.form.icon === e
                          ? 'border-primary bg-primary/10 scale-110'
                          : 'hover:border-primary/50 hover:bg-muted'
                      )}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-1.5">Name</Label>
                <Input
                  value={editing.form.name}
                  onChange={(e) => setEditing({ ...editing, form: { ...editing.form, name: e.target.value } })}
                  placeholder="e.g. General Physician"
                />
              </div>

              <div>
                <Label className="mb-1.5">Description</Label>
                <Textarea
                  value={editing.form.description}
                  onChange={(e) => setEditing({ ...editing, form: { ...editing.form, description: e.target.value } })}
                  rows={3}
                  placeholder="Describe this service…"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="mb-1.5">Duration (minutes)</Label>
                  <Input
                    type="number"
                    value={editing.form.durationMinutes}
                    onChange={(e) => setEditing({ ...editing, form: { ...editing.form, durationMinutes: Number(e.target.value) } })}
                    min={5}
                    max={240}
                  />
                </div>
                <div>
                  <Label className="mb-1.5">Category</Label>
                  <Select
                    value={editing.form.category}
                    onValueChange={(v) => setEditing({ ...editing, form: { ...editing.form, category: v } })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="mb-1.5">Consultation type</Label>
                <Select
                  value={editing.form.consultationType}
                  onValueChange={(v) => setEditing({ ...editing, form: { ...editing.form, consultationType: v } })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="both">Online & Clinic</SelectItem>
                    <SelectItem value="online">Online only</SelectItem>
                    <SelectItem value="clinic">Clinic only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={save} disabled={saving} className="gradient-medical text-white gap-2">
                {saving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                {editing.id ? 'Save changes' : 'Create service'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete confirmation */}
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this service?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the service from your catalog. If it has existing appointments, it will be deactivated instead of deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
