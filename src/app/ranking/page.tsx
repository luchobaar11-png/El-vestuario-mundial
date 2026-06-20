'use client'
import React, { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Navbar } from '@/components/ui/Navbar'
import type { Standing, Profile } from '@/types/database'
import { Trophy, Star, TrendingUp, Target } from 'lucide-react'
import { clsx } from 'clsx'

type StandingWithProfile = Standing & { profiles: Profile }
const TOURNAMENT_ID = 'a1b2c3d4-0000-0000-0000-000000000001'

export default function RankingPage() {
  const [standings, setStandings] = useState<StandingWithProfile[]>([])
  const [myId,      setMyId]      = useState<string | null>(null)
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setMyId(user?.id ?? null)
      const { data } = await supabase
        .from('standings')
        .select('*, profiles(*)')
        .eq('tournament_id', TOURNAMENT_ID)
        .order('position', { ascending: true, nullsFirst: false })
      setStandings((data ?? []) as StandingWithProfile[])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-vm-black flex items-center justify-center">
      <div className="flex items-center gap-3 text-vm-gray">
        <div className="w-5 h-5 border-2 border-vm-orange border-t-transparent rounded-full animate-spin" />
        Cargando ranking...
      </div>
    </div>
  )

  const top3 = standings.slice(0, 3)
  const rest = standings.slice(3)
  const myStanding = standings.find(s => s.user_id === myId)

  return (
    <div className="min-h-screen bg-vm-black">
      <div className="h-1 bg-brand-gradient" />
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-vm-orange/10 border border-vm-orange/20 rounded-full px-4 py-1.5 mb-3">
            <Trophy size={14} className="text-vm-orange" />
            <span className="text-vm-orange text-xs font-bold uppercase tracking-widest">Tabla General</span>
          </div>
          <h1 className="text-3xl font-black text-vm-white">El Vestuario Mundial 2026</h1>
          <p className="text-vm-gray text-sm mt-1">Segunda Fecha — Fase de Grupos</p>
        </div>

        {/* My position quick card */}
        {myStanding && (
          <div className="bg-vm-orange/10 border border-vm-orange/30 rounded-2xl p-4 mb-6 flex items-center gap-4">
            <div className="text-3xl font-black text-vm-orange">#{myStanding.position ?? '—'}</div>
            <div className="flex-1">
              <p className="text-vm-white font-bold">{myStanding.profiles?.alias}</p>
              <p className="text-vm-gray text-xs">{myStanding.profiles?.full_name}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-vm-orange">{myStanding.total_points}</div>
              <div className="text-vm-gray text-xs">puntos</div>
            </div>
          </div>
        )}

        {standings.length === 0 ? (
          <div className="text-center py-20">
            <Trophy size={48} className="text-vm-grayDk mx-auto mb-4" />
            <p className="text-vm-gray font-semibold">Aún no hay participantes en el ranking.</p>
            <p className="text-vm-gray/60 text-sm mt-1">El ranking se actualiza cuando el admin carga los primeros resultados.</p>
          </div>
        ) : (
          <>
            {/* PODIUM — top 3 */}
            {top3.length >= 2 && (
              <div className="flex items-end justify-center gap-3 mb-8">
                {/* 2nd */}
                {top3[1] && (
                  <div className="flex-1 bg-vm-card border border-vm-border rounded-2xl p-4 text-center">
                    <div className="text-3xl mb-2">🥈</div>
                    <div className="text-2xl font-black text-vm-white">{top3[1].total_points}</div>
                    <div className="text-vm-white font-bold text-sm truncate mt-1">{top3[1].profiles?.alias}</div>
                    <div className="text-vm-gray text-xs truncate">{top3[1].profiles?.full_name}</div>
                    <div className="flex justify-center gap-3 mt-2 text-xs text-vm-gray">
                      <span className="flex items-center gap-1"><Star size={10} className="text-vm-orange" />{top3[1].exact_scores}</span>
                      <span className="flex items-center gap-1"><Target size={10} />{top3[1].correct_results}</span>
                    </div>
                  </div>
                )}
                {/* 1st — taller */}
                {top3[0] && (
                  <div className="flex-1 bg-vm-card border border-vm-orange/40 rounded-2xl p-5 text-center shadow-orange -mt-3">
                    <div className="text-4xl mb-2">🥇</div>
                    <div className="text-3xl font-black text-vm-orange">{top3[0].total_points}</div>
                    <div className="text-vm-white font-bold truncate mt-1">{top3[0].profiles?.alias}</div>
                    <div className="text-vm-gray text-xs truncate">{top3[0].profiles?.full_name}</div>
                    <div className="flex justify-center gap-3 mt-2 text-xs text-vm-gray">
                      <span className="flex items-center gap-1"><Star size={10} className="text-vm-orange" />{top3[0].exact_scores}</span>
                      <span className="flex items-center gap-1"><Target size={10} />{top3[0].correct_results}</span>
                    </div>
                  </div>
                )}
                {/* 3rd */}
                {top3[2] && (
                  <div className="flex-1 bg-vm-card border border-vm-border rounded-2xl p-4 text-center">
                    <div className="text-3xl mb-2">🥉</div>
                    <div className="text-2xl font-black text-vm-white">{top3[2].total_points}</div>
                    <div className="text-vm-white font-bold text-sm truncate mt-1">{top3[2].profiles?.alias}</div>
                    <div className="text-vm-gray text-xs truncate">{top3[2].profiles?.full_name}</div>
                    <div className="flex justify-center gap-3 mt-2 text-xs text-vm-gray">
                      <span className="flex items-center gap-1"><Star size={10} className="text-vm-orange" />{top3[2].exact_scores}</span>
                      <span className="flex items-center gap-1"><Target size={10} />{top3[2].correct_results}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Full table */}
            <div className="bg-vm-card border border-vm-border rounded-2xl overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-[44px_1fr_64px_48px_48px] gap-2 px-4 py-3 text-xs font-bold text-vm-gray uppercase tracking-wider border-b border-vm-border bg-vm-dark">
                <div>#</div>
                <div>Participante</div>
                <div className="text-center">Pts</div>
                <div className="text-center" title="Marcadores exactos">
                  <Star size={12} className="mx-auto text-vm-orange" />
                </div>
                <div className="text-center" title="Resultados correctos">
                  <Target size={12} className="mx-auto" />
                </div>
              </div>

              {/* All rows */}
              {standings.map((s, idx) => {
                const isMe  = s.user_id === myId
                const pos   = s.position ?? idx + 1
                const medal = pos === 1 ? '🥇' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : null
                return (
                  <div key={s.id} className={clsx(
                    'grid grid-cols-[44px_1fr_64px_48px_48px] gap-2 px-4 py-3 items-center border-b border-vm-border/40 last:border-0 transition-colors',
                    isMe ? 'bg-vm-orange/8 border-l-2 border-l-vm-orange' : 'hover:bg-vm-dark/60'
                  )}>
                    <div className="font-black text-sm text-vm-gray">
                      {medal ?? <span className={isMe ? 'text-vm-orange' : 'text-vm-grayMid'}>{pos}</span>}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-vm-white font-semibold text-sm truncate">{s.profiles?.alias}</span>
                        {isMe && (
                          <span className="shrink-0 text-xs bg-vm-orange/15 text-vm-orange border border-vm-orange/25 px-1.5 py-0.5 rounded font-bold">Vos</span>
                        )}
                      </div>
                      <div className="text-vm-gray text-xs truncate">{s.profiles?.full_name}</div>
                    </div>
                    <div className="text-center">
                      <span className={clsx('font-black text-lg', isMe ? 'text-vm-orange' : 'text-vm-white')}>
                        {s.total_points}
                      </span>
                    </div>
                    <div className="text-center">
                      <span className="text-vm-orange font-bold">{s.exact_scores}</span>
                    </div>
                    <div className="text-center">
                      <span className="text-vm-success font-bold">{s.correct_results}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <p className="text-vm-gray text-xs text-center mt-4">
              Desempate: puntos → exactos → correctos → fecha de envío
            </p>
          </>
        )}
      </div>
    </div>
  )
}
