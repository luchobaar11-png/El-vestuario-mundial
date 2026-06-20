import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

export function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('es-AR', {
    hour: '2-digit', minute: '2-digit',
  })
}

export function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleString('es-AR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export function getScoreResult(home: number, away: number): 'home' | 'draw' | 'away' {
  if (home > away) return 'home'
  if (home < away) return 'away'
  return 'draw'
}

export function calculatePoints(
  predHome: number, predAway: number,
  realHome: number, realAway: number,
  isDouble = false
): { points: number; resultType: 'exact' | 'correct' | 'wrong' } {
  const mult = isDouble ? 2 : 1
  if (predHome === realHome && predAway === realAway) {
    return { points: 5 * mult, resultType: 'exact' }
  }
  if (getScoreResult(predHome, predAway) === getScoreResult(realHome, realAway)) {
    return { points: 2 * mult, resultType: 'correct' }
  }
  return { points: 0, resultType: 'wrong' }
}

export function getWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}
