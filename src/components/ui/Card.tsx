import React from 'react'
import { clsx } from 'clsx'

interface CardProps {
  children: React.ReactNode
  className?: string
  glow?: boolean
  orange?: boolean
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const PADDING = { none: '', sm: 'p-3', md: 'p-5', lg: 'p-7' }

export function Card({ children, className, glow, orange, hover, padding = 'md' }: CardProps) {
  return (
    <div className={clsx(
      'bg-vm-card border border-vm-border rounded-2xl shadow-card',
      glow  && 'shadow-orange border-vm-orange/30',
      orange && 'border-vm-orange/40',
      hover  && 'transition-all hover:border-vm-orange/40 hover:shadow-[0_4px_24px_rgba(232,71,10,0.1)]',
      PADDING[padding],
      className
    )}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={clsx('mb-4', className)}>{children}</div>
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={clsx('text-base font-bold text-vm-white', className)}>{children}</h2>
}

export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx('inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vm-orange/10 border border-vm-orange/20', className)}>
      <span className="text-xs font-bold text-vm-orange uppercase tracking-widest">{children}</span>
    </div>
  )
}
