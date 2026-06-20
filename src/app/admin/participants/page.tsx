'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { Profile } from '@/types/database'
import { ArrowLeft, Check, X, Search, Phone, Instagram, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { clsx } from 'clsx'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

type FilterTab = 'all' | 'pending' | 'approved' | 'rejected'

export default function AdminParticipants() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [filter,   setFilter]   = useState<FilterTab>('pending')
  const [search,   setSearch]   = useState('')
  const [loading,  setLoading]  = useState(true)
  const [acting,   setActing]   = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)

  const load = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'participant')
      .order('created_at', { ascending: false })
    setProfiles(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const setStatus = async (id: string, status: 'approved' | 'rejected') => {
    setActing(id)
    await supabase.from('profiles').update({ status }).eq('id', id)
    await supabase.from('audit_logs').insert({
      action: status === 'approved' ? 'participant_approved' : 'participant_rejected',
      entity_type: 'user',
      entity_id: id,
      new_values: { status },
    })
    await load()
    setActing(null)
  }

  const counts = {
    all:      profiles.length,
    pending:  profiles.filter(p => p.status === 'pending').length,
    approved: profiles.filter(p => p.status === 'approved').length,
    rejected: profiles.filter(p => p.status === 'rejected').length,
  }

  const filtered = profiles.filter(p => {
    const matchStatus = filter === 'all' || p.status === filter
    const q = search.toLowerCase()
    const matchSearch = !q ||
      p.full_name.toLowerCase().includes(q) ||
      p.alias.toLowerCase().includes(q) ||
      p.whatsapp.includes(q) ||
      (p.instagram ?? '').toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  const TABS: { key: FilterTab; label: string }[] = [
    { key: 'pending',  label: 'Pendientes' },
    { key: 'approved', label: 'Aprobados' },
    { key: 'rejected', label: 'Rechazados' },
    { key: 'all',      label: 'Todos' },
  ]

  return (
    <div className="min-h-screen bg-vm-black">
      <div className="h-1 bg-brand-gradient" />

      {/* Navbar */}
      <nav className="bg-vm-black border-b border-vm-border sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/admin/dashboard"
            className="w-9 h-9 rounded-xl bg-vm-card border border-vm-border flex items-center justify-center text-vm-gray hover:text-vm-white hover:border-vm-orange/30 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-vm-white font-black text-sm leading-tight">Gestión de Participantes</h1>
            <p className="text-vm-orange text-xs">Admin · El Vestuario Mundial</p>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-6">

        {/* Filter tabs */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {TABS.map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={clsx(
                'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all border',
                filter === key
                  ? 'bg-vm-orange text-white border-vm-orange shadow-orange-sm'
                  : 'bg-vm-card text-vm-gray border-vm-border hover:text-vm-white hover:border-vm-orange/30'
              )}>
              {label}
              <span className={clsx(
                'text-xs px-1.5 py-0.5 rounded-full font-black',
                filter === key ? 'bg-white/20 text-white' : 'bg-vm-dark text-vm-gray'
              )}>
                {counts[key]}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray pointer-events-none" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre, alias, WhatsApp o Instagram..."
            className="input-vm pl-9"
          />
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-20 text-vm-gray animate-pulse">Cargando participantes...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Search size={40} className="text-vm-grayDk mx-auto mb-3" />
            <p className="text-vm-gray">No hay participantes en esta categoría.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map(p => {
              const isExpanded = expanded === p.id
              const isActing   = acting === p.id
              const waLink     = `https://wa.me/${p.whatsapp.replace(/\D/g, '')}`

              return (
                <div key={p.id} className={clsx(
                  'bg-vm-card border rounded-2xl overflow-hidden transition-all',
                  p.status === 'pending' ? 'border-vm-warning/25' : 'border-vm-border'
                )}>
                  {/* Main row */}
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className={clsx(
                        'w-10 h-10 rounded-xl flex items-center justify-center text-base font-black shrink-0',
                        p.status === 'approved' ? 'bg-vm-success/15 text-vm-success' :
                        p.status === 'pending'  ? 'bg-vm-warning/15 text-vm-warning' :
                        'bg-vm-danger/10 text-vm-danger'
                      )}>
                        {p.alias.charAt(0).toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-vm-white font-bold text-sm">{p.full_name}</span>
                          <span className="text-vm-orange text-xs font-bold">@{p.alias}</span>
                          <StatusBadge status={p.status as any} />
                        </div>
                        <div className="flex flex-wrap gap-3 mt-1.5">
                          <a href={waLink} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs text-vm-gray hover:text-vm-success transition-colors">
                            <Phone size={12} className="text-vm-success" />
                            {p.whatsapp}
                          </a>
                          {p.instagram && (
                            <span className="flex items-center gap-1.5 text-xs text-vm-gray">
                              <Instagram size={12} className="text-vm-orange" />
                              {p.instagram}
                            </span>
                          )}
                          <span className="text-xs text-vm-grayMid">
                            {format(new Date(p.created_at), "d MMM yyyy", { locale: es })}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        {/* WhatsApp button */}
                        <a href={waLink} target="_blank" rel="noopener noreferrer"
                          className="w-8 h-8 rounded-lg bg-vm-success/10 border border-vm-success/20 flex items-center justify-center text-vm-success hover:bg-vm-success/20 transition-colors"
                          title="Abrir WhatsApp">
                          <MessageCircle size={14} />
                        </a>

                        {/* Approve/Reject */}
                        {p.status === 'pending' && (
                          <>
                            <button onClick={() => setStatus(p.id, 'approved')} disabled={isActing}
                              className="flex items-center gap-1 px-3 py-1.5 bg-vm-success/10 text-vm-success border border-vm-success/25 rounded-xl text-xs font-bold hover:bg-vm-success/20 disabled:opacity-40 transition-colors">
                              {isActing ? <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" /> : <Check size={13} />}
                              Aprobar
                            </button>
                            <button onClick={() => setStatus(p.id, 'rejected')} disabled={isActing}
                              className="flex items-center gap-1 px-3 py-1.5 bg-vm-danger/10 text-vm-danger border border-vm-danger/25 rounded-xl text-xs font-bold hover:bg-vm-danger/20 disabled:opacity-40 transition-colors">
                              <X size={13} />
                              Rechazar
                            </button>
                          </>
                        )}
                        {p.status === 'approved' && (
                          <button onClick={() => setStatus(p.id, 'rejected')} disabled={isActing}
                            className="px-3 py-1.5 bg-vm-danger/8 text-vm-danger border border-vm-danger/20 rounded-xl text-xs font-bold hover:bg-vm-danger/15 disabled:opacity-40 transition-colors">
                            Rechazar
                          </button>
                        )}
                        {p.status === 'rejected' && (
                          <button onClick={() => setStatus(p.id, 'approved')} disabled={isActing}
                            className="px-3 py-1.5 bg-vm-success/8 text-vm-success border border-vm-success/20 rounded-xl text-xs font-bold hover:bg-vm-success/15 disabled:opacity-40 transition-colors">
                            Aprobar
                          </button>
                        )}

                        {/* Expand */}
                        <button onClick={() => setExpanded(p => p === p ? null : p.id)}
                          className="w-8 h-8 rounded-lg bg-vm-dark border border-vm-border flex items-center justify-center text-vm-gray hover:text-vm-white hover:border-vm-orange/30 transition-colors"
                          onClick={() => setExpanded(e => e === p.id ? null : p.id)}>
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div className="border-t border-vm-border bg-vm-dark px-4 py-3 text-xs text-vm-gray space-y-1">
                      <div><span className="text-vm-grayMid">ID:</span> <span className="font-mono text-vm-white">{p.id}</span></div>
                      <div><span className="text-vm-grayMid">Registro:</span> {format(new Date(p.created_at), "d 'de' MMMM yyyy 'a las' HH:mm", { locale: es })}</div>
                      <div><span className="text-vm-grayMid">Rol:</span> {p.role}</div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {filtered.length > 0 && (
          <p className="text-vm-gray text-xs text-center mt-5">
            Mostrando {filtered.length} de {profiles.length} participantes
          </p>
        )}
      </div>
    </div>
  )
}
