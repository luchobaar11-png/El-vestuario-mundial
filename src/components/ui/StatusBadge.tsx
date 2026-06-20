import React from 'react'
import { clsx } from 'clsx'

type Status = 'pending' | 'approved' | 'rejected' | 'upcoming' | 'open' | 'closed' | 'finished' | 'live' | 'cancelled'

const CONFIG: Record<Status, { label: string; cls: string; dot?: string }> = {
  pending:   { label: 'Pendiente',   cls: 'bg-vm-warning/10 text-vm-warning border-vm-warning/30', dot: 'bg-vm-warning' },
  approved:  { label: 'Aprobado',    cls: 'bg-vm-success/10 text-vm-success border-vm-success/30', dot: 'bg-vm-success' },
  rejected:  { label: 'Rechazado',   cls: 'bg-vm-danger/10 text-vm-danger border-vm-danger/30',   dot: 'bg-vm-danger' },
  upcoming:  { label: 'Próximo',     cls: 'bg-vm-grayDk/30 text-vm-gray border-vm-grayDk/30' },
  open:      { label: 'Abierto',     cls: 'bg-vm-success/10 text-vm-success border-vm-success/30', dot: 'bg-vm-success' },
  closed:    { label: 'Cerrado',     cls: 'bg-vm-danger/10 text-vm-danger border-vm-danger/30' },
  finished:  { label: 'Finalizado',  cls: 'bg-vm-orange/10 text-vm-orange border-vm-orange/30' },
  live:      { label: 'EN VIVO',     cls: 'bg-vm-danger/10 text-vm-danger border-vm-danger/30 animate-pulse', dot: 'bg-vm-danger' },
  cancelled: { label: 'Cancelado',   cls: 'bg-vm-grayDk/30 text-vm-gray border-vm-grayDk/30' },
}

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const cfg = CONFIG[status] ?? { label: status, cls: 'bg-vm-grayDk/30 text-vm-gray border-vm-grayDk/30' }
  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
      cfg.cls, className
    )}>
      {cfg.dot && <span className={clsx('w-1.5 h-1.5 rounded-full shrink-0', cfg.dot)} />}
      {cfg.label}
    </span>
  )
}
