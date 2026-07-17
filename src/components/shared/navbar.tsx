'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity,
  Calendar,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Stethoscope,
  Sun,
  User,
  X,
  Bell,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/shared/avatar'
import { useAppStore } from '@/lib/store'
import { api, type Notification } from '@/lib/api'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Doctors', href: '/doctors' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Reviews', href: '/reviews' },
  { label: 'FAQ', href: '/faq' },
]

export function Navbar() {
  const { user, openAuth, logout, theme, toggleTheme, setView, goHome } = useAppStore()
  const pathname = usePathname()
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifs, setNotifs] = useState<Notification[]>([])

  // Check if we're on a dashboard page (these shouldn't show nav links)
  const isDashboard = pathname?.startsWith('/dashboard')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!user) return
    let active = true
    api.getNotifications().then((r) => active && setNotifs(r.notifications)).catch(() => {})
    const t = setInterval(() => {
      api.getNotifications().then((r) => active && setNotifs(r.notifications)).catch(() => {})
    }, 30000)
    return () => {
      active = false
      clearInterval(t)
    }
  }, [user])

  const unread = notifs.filter((n) => !n.read).length

  const goToDashboard = () => {
    if (!user) return
    if (user.role === 'PATIENT') router.push('/dashboard/patient')
    else if (user.role === 'DOCTOR') router.push('/dashboard/doctor')
    else if (user.role === 'ADMIN') router.push('/dashboard/admin')
  }

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname?.startsWith(href)
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'glass-strong border-b border-border/60 shadow-sm'
          : 'bg-background/80 backdrop-blur-md border-b border-border/30'
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button onClick={() => { goHome(); router.push('/') }} className="flex items-center gap-2 group cursor-pointer">
          <div className="relative flex size-9 items-center justify-center rounded-xl gradient-medical shadow-medical transition-transform group-hover:scale-105">
            <Stethoscope className="size-5 text-white" />
            <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-emerald-400 ring-2 ring-background" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-bold tracking-tight">
              Medi<span className="text-gradient-medical">Care</span>
            </span>
            <span className="text-[10px] text-muted-foreground font-medium">Your Health, Our Priority</span>
          </div>
        </button>

        {/* Desktop nav */}
        {!isDashboard && (
          <nav className="hidden md:flex items-center gap-0.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3 py-2 text-sm font-medium rounded-md transition-all cursor-pointer',
                  isActive(link.href)
                    ? 'text-primary bg-primary/8'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full cursor-pointer hover:bg-muted"
          >
            {theme === 'light' ? <Moon className="size-5" /> : <Sun className="size-5" />}
          </Button>

          {user ? (
            <>
              {/* Notifications */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative rounded-full cursor-pointer hover:bg-muted">
                    <Bell className="size-5" />
                    {unread > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 p-0">
                  <div className="flex items-center justify-between border-b px-3 py-2">
                    <span className="text-sm font-semibold">Notifications</span>
                    {unread > 0 && (
                      <button
                        onClick={() => {
                          api.markNotificationRead(undefined, true).then(() =>
                            setNotifs((ns) => ns.map((n) => ({ ...n, read: true })))
                          )
                        }}
                        className="text-xs text-primary hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto scrollbar-thin">
                    {notifs.length === 0 ? (
                      <div className="px-3 py-6 text-center text-sm text-muted-foreground">No notifications</div>
                    ) : (
                      notifs.slice(0, 12).map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            if (!n.read) {
                              api.markNotificationRead(n.id).then(() =>
                                setNotifs((ns) => ns.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
                              )
                            }
                          }}
                          className={cn(
                            'flex w-full flex-col gap-0.5 border-b px-3 py-2 text-left transition-colors hover:bg-accent/50 cursor-pointer',
                            !n.read && 'bg-primary/5'
                          )}
                        >
                          <div className="flex items-center gap-2">
                            {!n.read && <span className="size-1.5 rounded-full bg-primary" />}
                            <span className="text-xs font-semibold flex-1 truncate">{n.title}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                            </span>
                          </div>
                          <span className="text-xs text-muted-foreground line-clamp-2">{n.message}</span>
                        </button>
                      ))
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full border border-border/60 bg-background/80 p-1 pr-2 hover:bg-accent/50 transition-colors cursor-pointer">
                    <Avatar src={user.avatarUrl} name={`${user.firstName} ${user.lastName}`} size={28} />
                    <ChevronDown className="size-3.5 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="flex items-center gap-2">
                    <Avatar src={user.avatarUrl} name={`${user.firstName} ${user.lastName}`} size={32} />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{user.firstName} {user.lastName}</span>
                      <span className="text-xs text-muted-foreground">{user.email}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={goToDashboard} className="cursor-pointer">
                    <LayoutDashboard className="mr-2 size-4" /> Dashboard
                  </DropdownMenuItem>
                  {user.role === 'PATIENT' && (
                    <DropdownMenuItem onClick={() => router.push('/dashboard/patient')} className="cursor-pointer">
                      <Calendar className="mr-2 size-4" /> My Appointments
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => { logout(); router.push('/') }} className="cursor-pointer text-rose-600 focus:text-rose-600">
                    <LogOut className="mr-2 size-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => openAuth('login')} className="hidden sm:inline-flex cursor-pointer hover:bg-muted">
                Sign in
              </Button>
              <Button onClick={() => openAuth('register')} className="gradient-medical text-white hover:opacity-90 shadow-medical cursor-pointer">
                Get started
              </Button>
            </>
          )}

          {/* Mobile toggle */}
          {!isDashboard && (
            <Button variant="ghost" size="icon" className="md:hidden cursor-pointer hover:bg-muted" onClick={() => setMobileOpen((v) => !v)}>
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && !isDashboard && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden glass-strong border-b border-border/60"
          >
            <nav className="flex flex-col gap-1 px-4 py-3">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'px-3 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer',
                    isActive(link.href)
                      ? 'text-primary bg-primary/8'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  )}
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <Button onClick={() => { openAuth('login'); setMobileOpen(false) }} variant="outline" className="mt-2 cursor-pointer">
                  Sign in
                </Button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
