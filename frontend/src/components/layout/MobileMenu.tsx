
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
  closed: { x: '100%' },
  open: { x: 0 },
}

const itemVariants = {
  closed: { opacity: 0, x: 8 },
  open: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: Math.min(i * 0.015, 0.1),
      duration: 0.18,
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

  // Scroll lock and keyboard accessibility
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

      const elements = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], select, input'
      )

      const first = elements[0]
      const last = elements[elements.length - 1]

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
          {/* Backdrop */}
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="
              fixed inset-0 z-[60]
              bg-black/55 backdrop-blur-[2px]
              lg:hidden
            "
            onClick={onClose}
            aria-label="Close navigation menu"
            tabIndex={-1}
          />

          {/* Compact Drawer */}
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
              stiffness: 380,
              damping: 38,
            }}
            className="
              mobile-menu-panel fixed inset-y-0 right-0
              z-[70] flex h-[100dvh]
              w-[min(320px,100vw)]
              flex-col overflow-hidden
              lg:hidden
            "
          >
            {/* Compact Header */}
            <header className="
              flex shrink-0 items-center justify-between
              border-b border-theme
              px-4 py-2 pt-safe
            ">
              <div className="min-w-0">
                <p
                  id="mobile-menu-title"
                  className="
                    font-display text-base font-bold
                    leading-tight text-gradient-brand
                  "
                >
                  REAGLE FX
                </p>

                <p className="
                  mt-0.5 text-[9px] font-medium
                  uppercase tracking-[0.17em]
                  text-theme-accent
                ">
                  Empire · 2030
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close navigation"
                className="
                  flex h-9 w-9 shrink-0
                  items-center justify-center
                  rounded-lg border border-theme
                  bg-theme-elevated text-theme-primary
                  transition active:scale-95
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-theme-accent
                "
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            {/* Compact Navigation */}
            <nav
              aria-label="Main navigation"
              className="
                min-h-0 flex-1 overflow-y-auto
                overscroll-contain px-3 py-3
              "
            >
              <p className="
                mb-2 px-2 text-[9px] font-bold
                uppercase tracking-[0.18em]
                text-theme-muted
              ">
                Navigation
              </p>

              <ul className="space-y-1.5">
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
                        aria-current={
                          isActive ? 'location' : undefined
                        }
                        className={`
                          group flex min-h-12 w-full
                          items-center gap-3
                          rounded-lg border px-3 py-1.5
                          text-left transition-colors
                          focus-visible:outline-none
                          focus-visible:ring-2
                          focus-visible:ring-theme-accent
                          active:scale-[0.99]
                          ${
                            isActive
                              ? 'border-theme-accent/35 bg-theme-accent/10'
                              : 'border-transparent bg-theme-elevated/40 hover:border-theme hover:bg-theme-elevated'
                          }
                        `}
                      >
                        {/* Icon */}
                        <span className={`
                          flex h-8 w-8 shrink-0
                          items-center justify-center
                          rounded-lg
                          ${
                            isActive
                              ? 'bg-theme-accent text-white'
                              : 'bg-theme-elevated text-theme-accent'
                          }
                        `}>
                          <Icon className="h-4 w-4" />
                        </span>

                        {/* Label */}
                        <span className={`
                          min-w-0 flex-1 truncate
                          text-[13px] font-semibold
                          ${
                            isActive
                              ? 'text-theme-accent'
                              : 'text-theme-primary'
                          }
                        `}>
                          {navLabels[key]}
                        </span>

                        <ChevronRight className="
                          h-3.5 w-3.5 shrink-0
                          text-theme-muted
                          transition-transform
                          group-active:translate-x-0.5
                        " />
                      </button>
                    </motion.li>
                  )
                })}
              </ul>
            </nav>

            {/* Compact Footer */}
            <footer className="
              shrink-0 border-t border-theme
              bg-theme-panel/95
              px-3 py-2 pb-safe
              backdrop-blur-xl
            ">
              {/* Preferences */}
              <div className="
                mb-2 flex min-h-10 items-center
                justify-between gap-2
                rounded-lg border border-theme
                bg-theme-elevated/50 px-2 py-1
              ">
                <ThemeToggle />
                <LanguageSwitcher />
              </div>

              {/* VIP Desk */}
              {hasVipSession && onOpenDesk && (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onOpenDesk()
                  }}
                  className="
                    mb-1.5 flex min-h-9 w-full
                    items-center justify-center gap-2
                    rounded-lg border border-amber-500/30
                    bg-amber-500/10 px-2
                    text-xs font-semibold text-amber-500
                    active:scale-[0.99]
                  "
                >
                  <Radio className="h-4 w-4" />
                  {t.vip.openDesk}
                </button>
              )}

              {/* Student Login */}
              <button
                type="button"
                onClick={handleLogin}
                className="
                  mb-1.5 flex min-h-9 w-full
                  items-center justify-center gap-2
                  rounded-lg border border-theme-accent/30
                  bg-theme-accent/10 px-2
                  text-xs font-semibold text-theme-accent
                  active:scale-[0.99]
                "
              >
                <LogIn className="h-4 w-4" />
                <span className="truncate">{loginLabel}</span>
              </button>

              {/* WhatsApp */}
              <a
                href={BRAND.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  flex min-h-10 w-full
                  items-center justify-center gap-2
                  rounded-lg
                  bg-gradient-to-r
                  from-emerald-500 to-emerald-600
                  px-3 text-xs font-bold text-white
                  shadow-[0_3px_12px_rgba(16,185,129,0.15)]
                  transition active:scale-[0.99]
                "
              >
                <MessageCircle className="h-4 w-4" />
                {t.mobile.joinWhatsapp}
              </a>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
