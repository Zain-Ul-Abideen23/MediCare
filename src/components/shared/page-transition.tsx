'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'

/**
 * GSAP-powered page transitions.
 * Animates a fade + slide-up on every route change.
 * Wrap the <main> content with this provider.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const el = ref.current
    // Kill any existing animations
    gsap.killTweensOf(el)
    // Set initial state
    gsap.set(el, { opacity: 0, y: 16 })
    // Animate in
    const ctx = gsap.context(() => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: 'power3.out',
      })
      // Stagger animate children with [data-animate] attribute
      const items = el.querySelectorAll('[data-animate]')
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
            stagger: 0.06,
            delay: 0.1,
          }
        )
      }
    }, ref)
    return () => ctx.revert()
  }, [pathname])

  return <div ref={ref}>{children}</div>
}
