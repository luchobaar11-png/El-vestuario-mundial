'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Logo } from './Logo'
import { clsx } from 'clsx'
import { Menu, X, Trophy, Star, User, LogOut, LayoutDashboard } from 'lucide-react'

interface NavbarProps {
  userAlias?: string
  isAdmin?: boolean
  onSignOut?: () => void
}

const NAV_LINKS = [
  { href: '/predictions', label: 'Pronósticos', icon: Star },
  { href: '/ranking',     label: 'Ranking',      icon: Trophy },
  { href: '/profile',     label: 'Mi Perfil',    icon: User },
]

export function Navbar({ userAlias, isAdmin, onSignOut }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const path = usePathname()

  return (
    <nav className="sticky top-0 z-50 bg-vm-black/95 backdrop-blur-md border-b border-vm-border">
      {/* Orange top accent line */}
      <div className="h-0.5 bg-brand-gradient absolute top-0 left-0 right-0" />

      <div className="max-w-5xl mx-auto px-4 pt-0.5">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" onClick={() => setOpen(false)}>
            <Logo size="sm" />
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-0.5">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = path === href || path.startsWith(href + '/')
              return (
                <Link key={href} href={href} className={clsx(
                  'flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'text-vm-orange bg-vm-orange/10'
                    : 'text-vm-gray hover:text-vm-white hover:bg-vm-card'
                )}>
                  <Icon size={15} />
                  {label}
                </Link>
              )
            })}
            {isAdmin && (
              <Link href="/admin/dashboard" className={clsx(
                'flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ml-1 border',
                path.startsWith('/admin')
                  ? 'text-vm-orange border-vm-orange/40 bg-vm-orange/10'
                  : 'text-vm-gray border-vm-border hover:text-vm-orange hover:border-vm-orange/30 hover:bg-vm-orange/5'
              )}>
                <LayoutDashboard size={15} />
                Admin
              </Link>
            )}
          </div>

          {/* Desktop user info */}
          <div className="hidden md:flex items-center gap-3">
            {userAlias && (
              <span className="text-sm">
                <span className="text-vm-gray">Hola, </span>
                <span className="text-vm-white font-semibold">{userAlias}</span>
              </span>
            )}
            {onSignOut && (
              <button
                onClick={onSignOut}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-vm-gray hover:text-vm-danger hover:bg-vm-danger/5 transition-colors"
              >
                <LogOut size={14} />
                Salir
              </button>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 text-vm-gray hover:text-vm-white rounded-lg hover:bg-vm-card transition-colors"
            onClick={() => setOpen(!open)}
            aria-label="Menú"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-vm-border bg-vm-black animate-slide-down pb-3">
          {userAlias && (
            <div className="px-4 py-3 border-b border-vm-border mb-1">
              <p className="text-xs text-vm-gray">Conectado como</p>
              <p className="text-vm-white font-bold">{userAlias}</p>
            </div>
          )}
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active = path === href
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)} className={clsx(
                'flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors',
                active ? 'text-vm-orange bg-vm-orange/5' : 'text-vm-gray hover:text-vm-white'
              )}>
                <Icon size={18} />
                {label}
              </Link>
            )
          })}
          {isAdmin && (
            <Link href="/admin/dashboard" onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-vm-orange border-t border-vm-border mt-1">
              <LayoutDashboard size={18} />
              Panel Admin
            </Link>
          )}
          {onSignOut && (
            <button onClick={onSignOut}
              className="flex items-center gap-3 px-4 py-3 w-full text-sm font-medium text-vm-danger border-t border-vm-border mt-1">
              <LogOut size={18} />
              Cerrar sesión
            </button>
          )}
        </div>
      )}
    </nav>
  )
}
