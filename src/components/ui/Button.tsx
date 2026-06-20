import React from 'react'
import { clsx } from 'clsx'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline' | 'dark'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  loading?: boolean
  fullWidth?: boolean
  iconLeft?: React.ReactNode
  iconRight?: React.ReactNode
}

const VARIANTS = {
  primary:   'bg-vm-orange text-white hover:bg-vm-orangeHov active:bg-vm-orangeDk shadow-orange-sm hover:shadow-orange font-bold',
  secondary: 'bg-vm-card border border-vm-border text-vm-white hover:bg-vm-cardHov hover:border-vm-orange/40 font-semibold',
  ghost:     'bg-transparent text-vm-gray hover:text-vm-white hover:bg-vm-card font-medium',
  danger:    'bg-vm-danger/10 border border-vm-danger/30 text-vm-danger hover:bg-vm-danger/20 font-semibold',
  outline:   'bg-transparent border border-vm-orange text-vm-orange hover:bg-vm-orange/10 font-semibold',
  dark:      'bg-vm-dark border border-vm-border text-vm-white hover:bg-vm-card font-semibold',
}

const SIZES = {
  xs: 'text-xs px-3 py-1.5 gap-1.5 rounded-lg',
  sm: 'text-sm px-3.5 py-2 gap-2 rounded-xl',
  md: 'text-sm px-5 py-2.5 gap-2 rounded-xl',
  lg: 'text-base px-6 py-3 gap-2.5 rounded-xl',
  xl: 'text-lg px-8 py-4 gap-3 rounded-2xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  iconLeft,
  iconRight,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center transition-all duration-150',
        'active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : iconLeft ? (
        <span className="shrink-0">{iconLeft}</span>
      ) : null}
      <span>{children}</span>
      {!loading && iconRight && <span className="shrink-0">{iconRight}</span>}
    </button>
  )
}
