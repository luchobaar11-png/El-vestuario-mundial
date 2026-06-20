'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Search, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { clsx } from 'clsx'

const ACTION_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  result_scored:        { label: 'Resultado cargado',     color: 'text-vm-orange',  bg: 'bg-vm-orange/10 border-vm-orange/20' },
  participant_approved: { label: 'Participante aprobado', color: 'text-vm-success', bg: 'bg-vm-success/10 border-vm-success/20' },
  participant_rejected: { label: 'Participante rechazado',color: 'text-vm-danger',  bg: 'bg-vm-danger/10 border-vm-danger/20' },
  prediction_submitted: { label: 'Pronósticos enviados',  color: 'text-vm-white',   bg: 'bg-vm-card border-vm-border' },
  user_registered:      { label: 'Nuevo registro',        color: 'text-vm-gray',    bg: 'bg-vm-dark border-vm-border' },
}

export default function AdminAudit() {
  const [logs,    setLogs]    = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [filter,  setFilter]  = useState('all')

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('audit_logs')
      .select('*, profiles(full_name, alias)')
      .order('created_at', { ascending: false })
      .limit(300)
    setLogs(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const actions = [...new Set(logs.map(l => l.action))].sort()

  const filtered = logs.filter(l => {
    const matchAction = filter === 'all' || l.action === filter
    const q = search.toLowerCase()
    const matchSearch = !q ||
      l.action?.toLowerCase().includes(q) ||
      l.profiles?.full_name?.toLowerCase().includes(q) ||
      l.profiles?.alias?.toLowerCase().includes(q) ||
      l.entity_type?.toLowerCase().includes(q)
    return matchAction && matchSearch
  })

  return (
    <div className="min-h-screen bg-vm-black">
      <div className="h-1 bg-brand-gradient" />

      <nav className="bg-vm-black border-b border-vm-border sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/admin/dashboard"
            className="w-9 h-9 rounded-xl bg-vm-card border border-vm-border flex items-center justify-center text-vm-gray hover:text-vm-white hover:border-vm-orange/30 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div className="flex-1">
            <h1 className="text-vm-white font-black text-sm leading-tight">Auditoría del Sistema</h1>
            <p className="text-vm-orange text-xs">Admin · El Vestuario Mundial</p>
          </div>
          <button onClick={load}
            className="w-9 h-9 rounded-xl bg-vm-card border border-vm-border flex items-center justify-center text-vm-gray hover:text-vm-white hover:border-vm-orange/30 transition-colors">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray pointer-events-none" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por acción, usuario..."
              className="input-vm pl-9"
            />
          </div>
          <select value={filter} onChange={e => setFilter(e.target.value)}
            className="input-vm sm:w-52 bg-vm-card cursor-pointer">
            <option value="all">Todas las acciones</option>
            {actions.map(a => (
              <option key={a} value={a}>{ACTION_CONFIG[a]?.label ?? a}</option>
            ))}
          </select>
        </div>

        {/* Counts */}
        <div className="flex items-center gap-2 mb-4 text-sm">
          <span className="text-vm-gray">{filtered.length} registro{filtered.length !== 1 ? 's' : ''}</span>
          {filter !== 'all' && (
            <button onClick={() => setFilter('all')} className="text-vm-orange hover:underline text-xs">
              Limpiar filtro
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-20 text-vm-gray animate-pulse">Cargando registros...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-vm-gray">Sin registros.</div>
        ) : (
          <div className="bg-vm-card border border-vm-border rounded-2xl overflow-hidden">
            {/* Table header */}
            <div className="hidden md:grid grid-cols-[160px_1fr_160px_120px] gap-3 px-4 py-2.5 text-xs font-bold text-vm-gray uppercase tracking-wider border-b border-vm-border bg-vm-dark">
              <div>Fecha</div>
              <div>Acción</div>
              <div>Usuario</div>
              <div>Entidad</div>
            </div>

            {filtered.map((log, i) => {
              const cfg = ACTION_CONFIG[log.action] ?? { label: log.action, color: 'text-vm-gray', bg: 'bg-vm-dark border-vm-border' }
              return (
                <div key={log.id} className={clsx(
                  'px-4 py-3 border-b border-vm-border/40 last:border-0 transition-colors hover:bg-vm-dark/50',
                  'md:grid md:grid-cols-[160px_1fr_160px_120px] md:gap-3 md:items-center',
                  'flex flex-col gap-1.5'
                )}>
                  {/* Date */}
                  <div className="text-vm-grayMid text-xs font-mono">
                    {format(new Date(log.created_at), "d MMM · HH:mm", { locale: es })}
                  </div>

                  {/* Action badge */}
                  <div>
                    <span className={clsx('inline-flex text-xs font-bold px-2.5 py-1 rounded-full border', cfg.bg, cfg.color)}>
                      {cfg.label}
                    </span>
                  </div>

                  {/* User */}
                  <div>
                    {log.profiles?.alias ? (
                      <div>
                        <span className="text-vm-orange text-xs font-bold">@{log.profiles.alias}</span>
                        <span className="text-vm-gray text-xs ml-1.5">{log.profiles.full_name}</span>
                      </div>
                    ) : (
                      <span className="text-vm-grayMid text-xs">Sistema</span>
                    )}
                  </div>

                  {/* Entity */}
                  <div className="text-xs font-mono text-vm-grayMid truncate">
                    {log.entity_type && <span className="text-vm-border">{log.entity_type}/</span>}
                    <span className="text-vm-gray">{log.entity_id?.slice(0, 8) ?? '—'}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {!loading && logs.length > 0 && (
          <p className="text-vm-gray text-xs text-center mt-4">
            Últimos 300 registros · {logs.length} total
          </p>
        )}
      </div>
    </div>
  )
}
