'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from './AuthProvider'

const LINKS = [
  { href: '/resume-templates/', label: 'Resume templates' },
  { href: '/ats-checker/', label: 'ATS checker' },
  { href: '/jobs/', label: 'Fresher jobs' },
  { href: '/blog/', label: 'Blog' },
  { href: '/about/', label: 'About and contact' },
]

/** Phone-only menu: every nav link plus sign-in buttons with their names, which the header has no room for. */
export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { user, loading, signInWithGoogle, signInWithGithub, signOut } = useAuth()
  const panelRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Close when the route changes.
  useEffect(() => { setOpen(false) }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); buttonRef.current?.focus() }
    }
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <div className="sm:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="flex items-center justify-center h-9 w-9 rounded border border-gray-300 dark:border-neutral-700 text-gray-700 dark:text-gray-200"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          {open ? <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" /> : <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div
          id="mobile-menu"
          ref={panelRef}
          className="absolute left-0 right-0 top-full border-b border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-lg"
        >
          <nav aria-label="Menu" className="container mx-auto px-4 py-3 flex flex-col">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? 'page' : undefined}
                className="py-2.5 text-base font-medium text-gray-800 dark:text-gray-100 border-b border-gray-100 dark:border-neutral-900"
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-3 flex flex-col gap-2">
              {loading ? (
                <div aria-hidden="true" className="h-10 bg-gray-200 dark:bg-neutral-800 animate-pulse rounded" />
              ) : user ? (
                <>
                  {user.email && <p className="text-sm text-gray-600 dark:text-gray-400 truncate">Signed in as {user.email}</p>}
                  <button type="button" onClick={signOut} className="w-full py-2.5 text-sm font-medium text-white bg-gray-800 rounded">
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Sign in to save resumes. Building and downloading work without an account.</p>
                  <button type="button" onClick={signInWithGoogle} className="w-full py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded">
                    Sign in with Google
                  </button>
                  <button type="button" onClick={signInWithGithub} className="w-full py-2.5 text-sm font-medium text-white bg-gray-900 rounded">
                    Sign in with GitHub
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </div>
  )
}
