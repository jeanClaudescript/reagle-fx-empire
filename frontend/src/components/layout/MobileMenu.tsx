
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Home,
  User,
  TrendingUp,
  BookOpen,
  Play,
  Users,
  MessageCircle,
  ChevronRight,
  Calculator,
  Radio,
  LogIn,
} from 'lucide-react'
import { useEffect, useRef } from 'react'

import { BRAND, NAV_SECTIONS } from '@/constants/brand'
import { useLanguage } from '@/context/LanguageContext'
import { scrollToSection } from '@/hooks/useScrollSpy'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useStudentAccess } from '@/context/StudentAccessContext'

const NAV_ICONS: Record<string, typeof Home> = {
  home: Home,
  tools: Calculator,
  live: Radio,
  about: User,
  results: TrendingUp,
  lessons: BookOpen,
  videos: Play,
  community: Users,
  contact: MessageCircle,
}

interface MobileMenuProps {
  open: boolean
  onClose: () => void
  activeId: string
  onOpenDesk?: () => void
}

const panelVariants = {
  closed: {
    x: '100%',
    opacity: 0.96,
  },
  open: {
    x: 0,
    opacity: 1,
  },
}

const itemVariants = {
  closed: {
    opacity: 0,
    x: 12,
  },
  open: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: Math.min(i * 0.025, 0.15),
      duration: 0.22,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

export function MobileMenu({
  open,
  onClose,
  activeId,
  onOpenDesk,
}: MobileMenuProps) {
  const { t } = useLanguage()

  const {
    isLoggedIn,
    membershipStatus,
    hasVipSession,
  } = useStudentAccess()

  const panelRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const navLabels: Record<string, string> = {
    home: t.nav.home,
    tools: t.nav.tools,
    live: t.nav.live,
    about: t.nav.about,
    results: t.nav.results,
    lessons: t.nav.lessons,
    videos: t.nav.videos,
    community: t.nav.community,
    contact: t.nav.contact,
  }

  // Lock background scrolling and manage keyboard accessibility.
  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement as HTMLElement | null

    document.body.style.overflow = 'hidden'

    requestAnimationFrame(() => {
      closeButtonRef.current?.focus()
    })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab' || !panelRef.current) return

      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], select, input, [tabindex]:not([tabindex="-1"])'
      )

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (!first || !last) return

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus()
    }
  }, [open, onClose])

  const handleNav = (id: string) => {
    onClose()
    scrollToSection(id)
  }

  const handleLogin = () => {
    onClose()
    window.history.pushState({}, '', '/login')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const loginLabel = isLoggedIn
    ? membershipStatus === 'paid'
      ? t.studentLogin.paidBadge
      : membershipStatus === 'unpaid'
        ? t.studentLogin.unpaidBadge
        : t.studentLogin.notFoundBadge
    : t.nav.login

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Background overlay */}
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="mobile-menu-backdrop fixed inset-0 z-[60] lg:hidden"
            onClick={onClose}
            aria-label="Close navigation menu"
            tabIndex={-1}
          />

          {/* Navigation drawer */}
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
            initial="closed"
            animate="open"
            exit="closed"
            variants={panelVariants}
            transition={{
              type: 'spring',
              stiffness: 350,
              damping: 36,
            }}
            className="
              mobile-menu-panel fixed inset-y-0 right-0 z-[70]
              flex w-full max-w-[380px] flex-col
              overflow-hidden lg:hidden
            "
          >
            {/* Header */}
            <header className="
              relative flex shrink-0 items-center justify-between
              border-b border-theme px-5 py-3 pt-safe
            ">
              <div className="min-w-0">
                <p
                  id="mobile-menu-title"
                  className="font-display text-lg font-bold text-gradient-brand"
                >
                  REAGLE FX
                </p>

                <p className="
                  text-[10px] font-medium uppercase
                  tracking-[0.18em] text-theme-accent
                ">
                  Empire · 2030
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="
                  flex h-11 w-11 shrink-0 items-center justify-center
                  rounded-xl border border-theme bg-theme-elevated
                  text-theme-primary transition
                  hover:bg-theme-elevated/80
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-theme-accent
                  active:scale-95
                "
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {/* Scrollable navigation */}
            <nav
              aria-label="Main navigation"
              className="
                min-h-0 flex-1 overflow-y-auto overscroll-contain
                px-4 py-4
              "
            >
              <p className="
                mb-3 px-2 text-[10px] font-bold
                uppercase tracking-[0.18em] text-theme-muted
              ">
                Navigation
              </p>

              <ul className="space-y-2">
                {NAV_SECTIONS.map(({ id, key }, i) => {
                  const Icon = NAV_ICONS[key] ?? Home
                  const isActive = activeId === id

                  return (
                    <motion.li
                      key={id}
                      custom={i}
                      variants={itemVariants}
                      initial="closed"
                      animate="open"
                    >
                      <button
                        type="button"
                        onClick={() => handleNav(id)}
                        aria-current={isActive ? 'location' : undefined}
                        className={`
                          mobile-nav-item group flex min-h-[68px]
                          w-full items-center gap-3 rounded-xl
                          border px-3 py-2.5 text-left
                          transition-all duration-200
                          focus-visible:outline-none
                          focus-visible:ring-2
                          focus-visible:ring-theme-accent
                          active:scale-[0.99]
                          ${
                            isActive
                              ? 'mobile-nav-item-active border-theme-accent/30'
                              : 'border-transparent hover:border-theme hover:bg-theme-elevated/70'
                          }
                        `}
                      >
                        <span className={`
                          flex h-10 w-10 shrink-0 items-center
                          justify-center rounded-xl transition-colors
                          ${
                            isActive
                              ? 'bg-theme-accent text-white'
                              : 'bg-theme-elevated text-theme-accent'
                          }
                        `}>
                          <Icon className="h-5 w-5" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className={`
                            block truncate font-display text-sm
                            font-semibold
                            ${
                              isActive
                                ? 'text-theme-accent'
                                : 'text-theme-primary'
                            }
                          `}>
                            {navLabels[key]}
                          </span>
                        </span>

                        <ChevronRight className={`
                          h-4 w-4 shrink-0 transition-transform
                          ${
                            isActive
                              ? 'translate-x-0.5 text-theme-accent'
                              : 'text-theme-muted'
                          }
                        `} />
                      </button>
                    </motion.li>
                  )
                })}
              </ul>
            </nav>

            {/* Fixed bottom actions */}
            <footer className="
              relative z-10 shrink-0 border-t border-theme
              bg-theme-panel/95 p-4 pb-safe backdrop-blur-xl
            ">
              {/* Preferences */}
              <div className="
                mb-3 flex min-h-[48px] items-center
                justify-between gap-3 rounded-xl
                border border-theme bg-theme-elevated/60 px-3 py-2
              ">
                <ThemeToggle />
                <LanguageSwitcher />
              </div>

              {/* VIP desk */}
              {hasVipSession && onOpenDesk && (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onOpenDesk()
                  }}
                  className="
                    mb-2 flex min-h-11 w-full items-center
                    justify-center gap-2 rounded-xl
                    border border-amber-500/30
                    bg-amber-500/10 px-3 py-2.5
                    text-sm font-semibold text-amber-500
                    transition hover:bg-amber-500/15
                    active:scale-[0.99]
                  "
                >
                  <Radio className="h-4 w-4" />
                  {t.vip.openDesk}
                </button>
              )}

              {/* Student login - secondary action */}
              <button
                type="button"
                onClick={handleLogin}
                className="
                  mb-2 flex min-h-11 w-full items-center
                  justify-center gap-2 rounded-xl
                  border border-theme-accent/30
                  bg-theme-accent/10 px-3 py-2.5
                  text-sm font-semibold text-theme-accent
                  transition hover:bg-theme-accent/15
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-theme-accent
                  active:scale-[0.99]
                "
              >
                <LogIn className="h-4 w-4" />
                {loginLabel}
              </button>

              {/* WhatsApp - primary action */}
              <a
                href={BRAND.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  flex min-h-12 w-full items-center
                  justify-center gap-2 rounded-xl
                  bg-gradient-to-r from-emerald-500 to-emerald-600
                  px-4 py-3 text-sm font-bold text-white
                  shadow-[0_4px_16px_rgba(16,185,129,0.18)]
                  transition hover:brightness-105
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-emerald-500
                  focus-visible:ring-offset-2
                  active:scale-[0.99]
                "
              >
                <MessageCircle className="h-5 w-5" />
                {t.mobile.joinWhatsapp}
              </a>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
