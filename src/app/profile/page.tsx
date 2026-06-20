'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Navbar } from '@/components/ui/Navbar'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { Profile, Standing, Prediction, Match } from '@/types/database'
import { Phone, Instagram, Star, Trophy, Target, TrendingUp, LogOut, Send, Lock } from 'lucide-react'
import { clsx } from 'clsx'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

type PredWithMatch = Prediction & { matches: Match }
const TOURNAMENT_ID = 'a1b2c3d4-0000-0000-0000-000000000001'
const MATCHDAY_ID   = 'b1b2c3d4-0000-0000-0000-000000000001'

export default function ProfilePage() {
  const router = useRouter()
  const [profile,  setProfile]  = useState<Profile | null>(null)
  const [standing, setStanding] = useState<Standing | null>(null)
  const [preds,    setPreds]    = useState<PredWithMatch[]>([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }
      const [pRes, sRes, prRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('standings').select('*').eq('user_id', user.id).eq('tournament_id', TOURNAMENT_ID).maybeSingle(),
        supabase.from('predictions').select('*, matches(*)').eq('user_id', user.id).eq('matchday_id', MATCHDAY_ID).order('created_at'),
      ])
      setProfile(pRes.data)
      setStanding(sRes.data)
      setPreds((prRes.data ?? []) as PredWithMatch[])
      setLoading(false)
    }
    load()
  }, [router])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) return (
    <div className="min-h-screen bg-vm-black flex items-center justify-center">
      <div className="flex items-center gap-3 text-vm-gray">
        <div className="w-5 h-5 border-2 border-vm-orange border-t-transparent rounded-full animate-spin" />
        Cargando perfil...
      </div>
    </div>
  )

  const submitted   = preds.some(p => p.is_locked)
  const doubleMatch = preds.find(p => p.is_double)

  return (
    <div className="min-h-screen bg-vm-black">
      <div className="h-1 bg-brand-gradient" />
      <Navbar userAlias={profile?.alias} onSignOut={handleSignOut} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">

        {/* ── PROFILE HEADER ─────────────────────────────── */}
        <div className="bg-vm-card border border-vm-border rounded-2xl p-5">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-2xl bg-vm-orange flex items-center justify-center text-2xl font-black text-white shrink-0 shadow-orange-sm">
              {profile?.alias?.charAt(0).toUpperCase() ?? '?'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-black text-vm-white leading-tight">{profile?.alias}</h1>
                  <p className="text-vm-gray text-sm mt-0.5">{profile?.full_name}</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 text-xs text-vm-gray hover:text-vm-danger transition-colors shrink-0 mt-1"
                >
                  <LogOut size={13} />
                  Salir
                </button>
              </div>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <StatusBadge status={profile?.status as any} />
                {submitted && (
                  <span className="inline-flex items-center gap-1 text-xs text-vm-success border border-vm-success/25 bg-vm-success/8 px-2 py-0.5 rounded-full">
                    <Lock size={10} /> Pronósticos enviados
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-vm-border">
            <div className="flex items-center gap-2 text-vm-gray text-sm">
              <Phone size={14} className="text-vm-orange" />
              <span>{profile?.whatsapp}</span>
            </div>
            {profile?.instagram && (
              <div className="flex items-center gap-2 text-vm-gray text-sm">
                <Instagram size={14} className="text-vm-orange" />
                <span>{profile.instagram}</span>
              </div>
            )}
          </div>
        </div>

        {/* ── STATS ──────────────────────────────────────── */}
        {standing ? (
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Posición',  value: standing.position ? `#${standing.position}` : '—', icon: Trophy,    color: 'text-vm-orange' },
              { label: 'Puntos',    value: standing.total_points,                               icon: TrendingUp, color: 'text-vm-white' },
              { label: 'Exactos',   value: standing.exact_scores,                               icon: Star,      color: 'text-vm-orange' },
              { label: 'Correctos', value: standing.correct_results,                            icon: Target,    color: 'text-vm-success' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-vm-card border border-vm-border rounded-2xl p-3 text-center">
                <Icon size={16} className={`${color} mx-auto mb-1.5`} />
                <div className={`text-2xl font-black ${color}`}>{value}</div>
                <div className="text-vm-gray text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        ) : profile?.status === 'approved' && (
          <div className="bg-vm-card border border-vm-border rounded-2xl p-4 text-center">
            <TrendingUp size={24} className="text-vm-grayDk mx-auto mb-2" />
            <p className="text-vm-gray text-sm">Aún sin puntos. Los resultados se actualizan cuando el admin carga los marcadores.</p>
          </div>
        )}

        {/* ── PARTIDO DOBLE ─────────────────────────────── */}
        {doubleMatch && (
          <div className="bg-vm-card border border-vm-orange/35 rounded-2xl p-5 shadow-orange-sm">
            <div className="h-0.5 bg-brand-gradient rounded-full mb-4 -mx-5 -mt-5" style={{ borderRadius: '16px 16px 0 0' }} />
            <div className="flex items-center gap-2 mb-4">
              <Star size={16} className="text-vm-orange" fill="currentColor" />
              <span className="text-vm-orange font-black text-sm uppercase tracking-wider">Partido Doble</span>
              <span className="bg-vm-orange text-white text-xs font-black px-2 py-0.5 rounded-full ml-auto">×2</span>
            </div>

            {/* Teams */}
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="text-2xl">{doubleMatch.matches?.home_team_flag}</span>
                <span className="text-vm-white font-bold text-sm truncate">{doubleMatch.matches?.home_team}</span>
              </div>
              {/* Score boxes */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-11 h-11 bg-vm-dark border-2 border-vm-orange rounded-xl flex items-center justify-center text-xl font-black text-vm-white">
                  {doubleMatch.home_score_pred}
                </div>
                <span className="text-vm-orange font-black">–</span>
                <div className="w-11 h-11 bg-vm-dark border-2 border-vm-orange rounded-xl flex items-center justify-center text-xl font-black text-vm-white">
                  {doubleMatch.away_score_pred}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
                <span className="text-vm-white font-bold text-sm truncate text-right">{doubleMatch.matches?.away_team}</span>
                <span className="text-2xl">{doubleMatch.matches?.away_team_flag}</span>
              </div>
            </div>

            {/* Official result & points */}
            {doubleMatch.matches?.home_score !== null && (
              <div className="pt-3 border-t border-vm-border/50 text-center text-xs">
                <span className="text-vm-gray">Resultado: </span>
                <span className="text-vm-white font-bold">
                  {doubleMatch.matches?.home_score} – {doubleMatch.matches?.away_score}
                </span>
              </div>
            )}
            {doubleMatch.result_type && (
              <div className={clsx(
                'mt-2 text-center text-sm font-bold py-2 rounded-xl',
                doubleMatch.result_type === 'exact'   ? 'bg-vm-orange/15 text-vm-orange' :
                doubleMatch.result_type === 'correct' ? 'bg-vm-success/10 text-vm-success' :
                'bg-vm-danger/10 text-vm-danger'
              )}>
                {doubleMatch.result_type === 'exact'   ? `⚡ Marcador exacto — +${doubleMatch.points_earned} puntos` :
                 doubleMatch.result_type === 'correct' ? `✓ Resultado correcto — +${doubleMatch.points_earned} puntos` :
                 '✗ Error — 0 puntos'}
              </div>
            )}
          </div>
        )}

        {/* ── TODOS LOS PRONÓSTICOS ─────────────────────── */}
        {submitted ? (
          <div>
            <h2 className="text-vm-white font-bold mb-3 flex items-center gap-2 text-sm uppercase tracking-wide">
              <Send size={14} className="text-vm-orange" />
              Pronósticos enviados
            </h2>
            <div className="space-y-2">
              {preds.map(pred => {
                const match = pred.matches
                if (!match) return null
                return (
                  <div key={pred.id} className={clsx(
                    'bg-vm-card border rounded-xl p-3.5 flex items-center gap-3 transition-colors',
                    pred.is_double ? 'border-vm-orange/30' : 'border-vm-border'
                  )}>
                    {/* Group + teams */}
                    <div className="flex-1 min-w-0">
                      <div className="text-vm-orange text-xs font-bold mb-0.5">{match.group_name}</div>
                      <div className="flex items-center gap-1.5 text-sm">
                        <span>{match.home_team_flag}</span>
                        <span className="text-vm-white font-medium truncate">{match.home_team}</span>
                        <span className="text-vm-grayMid text-xs mx-0.5">vs</span>
                        <span className="text-vm-white font-medium truncate">{match.away_team}</span>
                        <span>{match.away_team_flag}</span>
                      </div>
                    </div>

                    {/* Prediction */}
                    <div className="flex items-center gap-1.5 shrink-0 text-vm-white font-black text-base">
                      <span>{pred.home_score_pred}</span>
                      <span className="text-vm-orange text-sm">–</span>
                      <span>{pred.away_score_pred}</span>
                      {pred.is_double && (
                        <Star size={11} className="text-vm-orange ml-0.5" fill="currentColor" />
                      )}
                    </div>

                    {/* Official */}
                    {match.home_score !== null && (
                      <div className="text-vm-gray text-xs shrink-0">
                        <span className="text-vm-grayMid">→ </span>
                        <span className="text-vm-white font-semibold">{match.home_score}–{match.away_score}</span>
                      </div>
                    )}

                    {/* Points badge */}
                    {pred.result_type && (
                      <span className={clsx(
                        'text-xs font-black px-2 py-1 rounded-lg shrink-0',
                        pred.result_type === 'exact'   ? 'bg-vm-orange/15 text-vm-orange' :
                        pred.result_type === 'correct' ? 'bg-vm-success/15 text-vm-success' :
                        'bg-vm-danger/10 text-vm-danger'
                      )}>
                        +{pred.points_earned}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ) : profile?.status === 'approved' && (
          <div className="bg-vm-card border border-vm-border rounded-2xl p-8 text-center">
            <Star size={36} className="text-vm-orange mx-auto mb-3 opacity-40" />
            <p className="text-vm-white font-bold mb-1">Aún no enviaste pronósticos</p>
            <p className="text-vm-gray text-sm mb-4">Completá todos los partidos antes del cierre.</p>
            <a href="/predictions"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-vm-orange text-white font-bold rounded-xl text-sm hover:bg-vm-orangeHov transition-colors">
              <Send size={14} />
              Ir a Pronósticos
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
