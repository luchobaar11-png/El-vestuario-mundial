import React from 'react'
import Image from 'next/image'
import { clsx } from 'clsx'

interface LogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  showText?: boolean
  variant?: 'full' | 'icon' | 'wordmark'
  className?: string
}

const SIZE_MAP = {
  xs: { img: 28, title: 13, sub: 8 },
  sm: { img: 36, title: 16, sub: 9 },
  md: { img: 48, title: 20, sub: 10 },
  lg: { img: 64, title: 26, sub: 12 },
  xl: { img: 88, title: 34, sub: 14 },
}

export function Logo({ size = 'md', showText = true, variant = 'full', className = '' }: LogoProps) {
  const s = SIZE_MAP[size]

  if (variant === 'icon') {
    return (
      <div className={clsx('inline-flex items-center justify-center', className)}>
        <Image
          src="/logo.jpg"
          alt="El Vestuario Mundial"
          width={s.img}
          height={s.img}
          className="rounded-xl object-cover"
          priority
        />
      </div>
    )
  }

  if (variant === 'wordmark') {
    return (
      <div className={clsx('inline-flex flex-col', className)}>
        <span className="font-black leading-none tracking-tight" style={{ fontSize: s.title }}>
          <span className="text-vm-orange">EL </span>
          <span className="text-vm-white">VESTUARIO</span>
        </span>
        <span className="text-vm-gray font-semibold tracking-[0.2em] uppercase" style={{ fontSize: s.sub }}>
          MUNDIAL
        </span>
      </div>
    )
  }

  // Full: icon + text
  return (
    <div className={clsx('inline-flex items-center gap-3', className)}>
      <div className="relative shrink-0">
        <Image
          src="/logo.jpg"
          alt="El Vestuario"
          width={s.img}
          height={s.img}
          className="rounded-xl object-cover"
          priority
        />
      </div>
      {showText && (
        <div className="flex flex-col">
          <span
            className="font-black leading-tight tracking-tight"
            style={{ fontSize: s.title }}
          >
            <span className="text-vm-orange">EL </span>
            <span className="text-vm-white">VESTUARIO</span>
          </span>
          <span
            className="text-vm-gray font-bold tracking-[0.25em] uppercase leading-tight"
            style={{ fontSize: s.sub }}
          >
            MUNDIAL
          </span>
        </div>
      )}
    </div>
  )
}

/* Icono SVG inline — replica del monograma del logo para uso en favicon/meta */
export function LogoMark({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size} height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Rombo naranja — parte superior (E) */}
      <path d="M50 8 L80 38 L50 52 L20 38 Z" fill="#E8470A" />
      {/* Chevron blanco — parte inferior (V) */}
      <path d="M20 52 L50 82 L80 52 L65 52 L50 67 L35 52 Z" fill="#FFFFFF" />
    </svg>
  )
}
