'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Users, CheckCircle, Clock, Star, Trophy, LayoutDashboard, FileText, LogOut, TrendingUp, ChevronRight } from 'lucide-react'

export default function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState({
    total: 0, approved: 0, pending: 0, submitted: 0, finished: 0, totalMatches: 0
  })
  const [loading, setLoading] = useState(true)
  const [adminName, setAdminName] = useState('')

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: p } = await supabase.from('profiles').select('alias').eq('id', user.id).single()
        setAdminName(p?.alias ?? 'Admin')
      }
      const [totalRes, approvedRes, pendingRes, subRes, finishedRes, matchRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'participant'),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('prediction_submissions').select('id', { count: 'exact', head: true }).eq('matchday_id', 'b1b2c3d4-0000-0000-0000-000000000001'),
        supabase.from('matches').select('id', { count: 'exact', head: true }).eq('status', 'finished'),
        supabase.from('matches').select('id', { count: 'exact', head: true }).eq('matchday_id', 'b1b2c3d4-0000-0000-0000-000000000001'),
      ])
      setStats({
        total: totalRes.count ?? 0,
        approved: approvedRes.count ?? 0,
        pending: pendingRes.count ?? 0,
        submitted: subRes.count ?? 0,
        finished: finishedRes.count ?? 0,
        totalMatches: matchRes.count ?? 0,
      })
      setLoading(false)
    }
    load()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const STATS = [
    { label: 'Participantes',       value: stats.total,     icon: Users,        color: 'text-vm-white',   bg: 'bg-vm-card border-vm-border' },
    { label: 'Aprobados',           value: stats.approved,  icon: CheckCircle,  color: 'text-vm-success', bg: 'bg-vm-success/8 border-vm-success/20' },
    { label: 'Pendientes',          value: stats.pending,   icon: Clock,        color: 'text-vm-warning', bg: 'bg-vm-warning/8 border-vm-warning/20' },
    { label: 'Pronósticos env.',    value: stats.submitted, icon: Star,         color: 'text-vm-orange',  bg: 'bg-vm-orange/8 border-vm-orange/20' },
    { label: 'Partidos finalizados',value: `${stats.finished}/${stats.totalMatches}`, icon: Trophy, color: 'text-vm-gray', bg: 'bg-vm-card border-vm-border' },
  ]

  const ACTIONS = [
    {
      href: '/admin/participants',
      icon: Users,
      label: 'Participantes',
      desc: 'Aprobar, rechazar y gestionar usuarios',
      badge: stats.pending > 0 ? `${stats.pending} pendiente${stats.pending > 1 ? 's' : ''}` : null,
    },
    {
      href: '/admin/results',
      icon: Trophy,
      label: 'Cargar Resultados',
      desc: 'Ingresar marcadores y recalcular ranking',
      badge: stats.totalMatches - stats.finished > 0
        ? `${stats.totalMatches - stats.finished} sin resultado`
        : 'Todos cargados',
    },
    {
      href: '/ranking',
      icon: TrendingUp,
      label: 'Tabla General',
      desc: 'Ver el ranking público de participantes',
      badge: null,
    },
    {
      href: '/admin/audit',
      icon: FileText,
      label: 'Auditoría',
      desc: 'Historial completo de acciones del sistema',
      badge: null,
    },
  ]

  return (
    <div className="min-h-screen bg-vm-black">
      <div className="h-1 bg-brand-gradient" />

      {/* Admin Navbar */}
      <nav className="bg-vm-black border-b border-vm-border sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/">
            <Image src="/logo.jpg" alt="El Vestuario" width={36} height={36} className="rounded-xl" />
          </Link>
          <div className="flex flex-col">
            <span className="text-vm-white font-black text-sm leading-tight">El Vestuario Mundial</span>
            <span className="text-vm-orange text-xs font-bold uppercase tracking-wider leading-tight">Panel Admin</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden sm:block text-vm-gray text-sm">
              <span className="text-vm-white font-semibold">{adminName}</span>
            </span>
            <Link href="/predictions"
              className="text-vm-gray hover:text-vm-white text-xs border border-vm-border rounded-lg px-3 py-1.5 hover:border-vm-orange/30 transition-colors">
              Vista usuario
            </Link>
            <button onClick={handleSignOut}
              className="flex items-center gap-1.5 text-vm-gray hover:text-vm-danger text-xs transition-colors">
              <LogOut size={13} />
              Salir
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Greeting */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-vm-white">
            Panel de <span className="text-vm-orange">Administración</span>
          </h1>
          <p className="text-vm-gray mt-1 text-sm">El Vestuario Mundial · Segunda Fecha 2026</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {STATS.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className={`border rounded-2xl p-4 ${bg}`}>
              <Icon size={18} className={`${color} mb-2.5`} />
              <div className={`text-3xl font-black leading-none ${color}`}>
                {loading ? <div className="w-8 h-7 bg-vm-border rounded animate-pulse" /> : value}
              </div>
              <div className="text-vm-gray text-xs mt-1.5 leading-tight">{label}</div>
            </div>
          ))}
        </div>

        {/* Pending alert */}
        {!loading && stats.pending > 0 && (
          <div className="flex items-center gap-3 bg-vm-warning/8 border border-vm-warning/25 rounded-2xl p-4 mb-6">
            <div className="w-10 h-10 bg-vm-warning/15 border border-vm-warning/30 rounded-xl flex items-center justify-center shrink-0">
              <Clock size={20} className="text-vm-warning" />
            </div>
            <div className="flex-1">
              <p className="text-vm-warning font-bold text-sm">
                {stats.pending} solicitud{stats.pending !== 1 ? 'es' : ''} pendiente{stats.pending !== 1 ? 's' : ''} de revisión
              </p>
              <p className="text-vm-gray text-xs">Aprobá o rechazá los participantes antes de que comience la fecha.</p>
            </div>
            <Link href="/admin/participants"
              className="shrink-0 flex items-center gap-1.5 bg-vm-warning/15 text-vm-warning border border-vm-warning/25 px-3 py-2 rounded-xl text-sm font-bold hover:bg-vm-warning/25 transition-colors">
              Revisar <ChevronRight size={14} />
            </Link>
          </div>
        )}

        {/* Progress bar */}
        {!loading && stats.totalMatches > 0 && (
          <div className="bg-vm-card border border-vm-border rounded-2xl p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-vm-white text-sm font-semibold">Progreso de resultados</span>
              <span className="text-vm-gray text-sm">
                <span className="text-vm-orange font-bold">{stats.finished}</span> / {stats.totalMatches}
              </span>
            </div>
            <div className="h-2 bg-vm-dark rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-gradient rounded-full transition-all duration-700"
                style={{ width: `${(stats.finished / stats.totalMatches) * 100}%` }}
              />
            </div>
            <p className="text-vm-gray text-xs mt-1.5">
              {stats.totalMatches - stats.finished > 0
                ? `${stats.totalMatches - stats.finished} partido${stats.totalMatches - stats.finished !== 1 ? 's' : ''} sin resultado oficial`
                : '✓ Todos los resultados cargados'
              }
            </p>
          </div>
        )}

        {/* Quick actions */}
        <h2 className="text-vm-white font-bold text-sm uppercase tracking-wider mb-4">Acciones</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {ACTIONS.map(({ href, label, icon: Icon, desc, badge }) => (
            <Link key={href} href={href}
              className="group bg-vm-card border border-vm-border rounded-2xl p-5 hover:border-vm-orange/40 hover:bg-vm-dark transition-all flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-vm-dark border border-vm-border flex items-center justify-center shrink-0 group-hover:bg-vm-orange/10 group-hover:border-vm-orange/30 transition-all">
                <Icon size={20} className="text-vm-gray group-hover:text-vm-orange transition-colors" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-vm-white font-bold text-sm">{label}</h3>
                  {badge && (
                    <span className="text-xs bg-vm-orange/15 text-vm-orange border border-vm-orange/25 px-2 py-0.5 rounded-full font-bold">
                      {badge}
                    </span>
                  )}
                </div>
                <p className="text-vm-gray text-xs mt-0.5">{desc}</p>
              </div>
              <ChevronRight size={16} className="text-vm-grayDk group-hover:text-vm-orange shrink-0 mt-0.5 transition-colors" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
