'use client'

import { useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Send, MessageSquare, Loader2, ArrowLeft } from 'lucide-react'
import { api, type Appointment, type Message } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/shared/avatar'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

export function MessageDialog({
  appointment,
  onClose,
}: {
  appointment: Appointment
  onClose: () => void
}) {
  const { user } = useAppStore()
  const qc = useQueryClient()
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['messages', appointment.id],
    queryFn: () => api.getMessages(appointment.id),
    refetchInterval: 5000, // poll every 5s for new messages
  })
  const messages = data?.messages ?? []

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    setSending(true)
    try {
      await api.sendMessage(appointment.id, content.trim())
      setContent('')
      qc.invalidateQueries({ queryKey: ['messages', appointment.id] })
      qc.invalidateQueries({ queryKey: ['appointments'] })
    } catch (err: any) {
      toast.error(err.message || 'Failed to send')
    } finally {
      setSending(false)
    }
  }

  const otherName = user?.role === 'PATIENT' ? appointment.doctor.name : appointment.patient.name
  const otherAvatar = user?.role === 'PATIENT' ? appointment.doctor.avatarUrl : appointment.patient.avatarUrl

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-hidden flex flex-col p-0 gap-0">
        {/* Header */}
        <DialogHeader className="border-b px-5 py-4">
          <DialogTitle className="flex items-center gap-3">
            <Avatar src={otherAvatar} name={otherName} size={40} />
            <div className="min-w-0">
              <p className="text-base font-semibold truncate">{otherName}</p>
              <p className="text-xs text-muted-foreground truncate">
                {appointment.service.icon} {appointment.service.name} · {appointment.appointmentNo}
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-3 min-h-[300px]">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-8">
              <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <MessageSquare className="size-8" />
              </div>
              <p className="mt-3 text-sm font-medium">No messages yet</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                Start the conversation. Messaging is available for confirmed and completed appointments.
              </p>
            </div>
          ) : (
            messages.map((m: Message) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn('flex gap-2', m.isMine ? 'flex-row-reverse' : 'flex-row')}
              >
                <Avatar src={m.senderAvatar} name={m.senderName} size={32} className="shrink-0" />
                <div className={cn('flex flex-col max-w-[75%]', m.isMine ? 'items-end' : 'items-start')}>
                  <div
                    className={cn(
                      'rounded-2xl px-3.5 py-2 text-sm',
                      m.isMine
                        ? 'gradient-medical text-white rounded-tr-md'
                        : 'bg-muted text-foreground rounded-tl-md'
                    )}
                  >
                    {m.content}
                  </div>
                  <span className="mt-0.5 px-1 text-[10px] text-muted-foreground">
                    {formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Input */}
        <form onSubmit={send} className="border-t p-3 flex gap-2 bg-card">
          <Input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type a message…"
            disabled={sending}
            maxLength={1000}
          />
          <Button type="submit" size="icon" disabled={sending || !content.trim()} className="gradient-medical text-white shrink-0">
            {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
