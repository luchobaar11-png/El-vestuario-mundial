'use client'
import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Navbar } from '@/components/ui/Navbar'
import { Button } from '@/components/ui/Button'
import type { Match, Prediction, Profile } from '@/types/database'
import { Star, Lock, CheckCircle, AlertCircle, Clock, Send } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { clsx } from 'clsx'

type PredForm = Record<string, { home: string; away: string }>
const TOURNAMENT_ID = 'a1b2c3d4-0000-0000-0000-000000000001'
const MATCHDAY_ID   = 'b1b2c3d4-0000-0000-0000-000000000001'

export default function PredictionsPage() {
  const [profile,   setProfile]   = useState<Profile | null>(null)
  const [matches,   setMatches]   = useState<Match[]>([])
  const [preds,     setPreds]     = useState<Record<string, Prediction>>({})
  const [form,      setForm]      = useState<PredForm>({})
  const [doubleId,  setDoubleId]  = useState<string | null>(null)
  const [locked,    setLocked]    = useState(false)
  const [loading,   setLoading]   = useState(true)
  const [saving,    setSaving]    = useState(false)
  const [msg,       setMsg]       = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }
    const [pRes, mRes, prRes, subRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('matches').select('*').eq('matchday_id', MATCHDAY_ID).order('group_name').order('match_number'),
      supabase.from('predictions').select('*').eq('user_id', user.id).eq('matchday_id', MATCHDAY_ID),
      supabase.from('prediction_submissions').select('*').eq('user_id', user.id).eq('matchday_id', MATCHDAY_ID).maybeSingle(),
    ])
    setProfile(pRes.data)
    setMatches(mRes.data ?? [])
    const pm: Record<string, Prediction> = {}
    const fi: PredForm = {}
    let dbl: string | null = null
    for (const p of (prRes.data ?? [])) {
      pm[p.match_id] = p
      fi[p.match_id] = { home: String(p.home_score_pred), away: String(p.away_score_pred) }
      if (p.is_double) dbl = p.match_id
    }
    setPreds(pm); setForm(fi); setDoubleId(dbl)
    setLocked(!!subRes.data); setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleScore = (id: string, side: 'home' | 'away', v: string) => {
    if (locked) return
    const val = v.replace(/\D/g, '').slice(0, 2)
    setForm(p => ({ ...p, [id]: { ...p[id] ?? { home: '', away: '' }, [side]: val } }))
  }

  const handleSubmit = async () => {
    if (locked) return
    const unfilled = matches.filter(m => { const f = form[m.id]; return !f || f.home === '' || f.away === '' })
    if (unfilled.length) { setMsg({ type: 'error', text: `Faltan ${unfilled.length} pronóstico(s). Completá todos los partidos.` }); return }
    if (!doubleId) { setMsg({ type: 'error', text: 'Debés seleccionar tu Partido Doble antes de enviar.' }); return }
    setSaving(true); setMsg(null)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    try {
      const rows = matches.map(m => ({
        user_id: user.id, match_id: m.id, tournament_id: TOURNAMENT_ID, matchday_id: MATCHDAY_ID,
        home_score_pred: parseInt(form[m.id]?.home || '0') || 0,
        away_score_pred: parseInt(form[m.id]?.away || '0') || 0,
        is_double: m.id === doubleId, is_locked: true, submitted_at: new Date().toISOString(),
      }))
      const { error: pe } = await supabase.from('predictions').upsert(rows, { onConflict: 'user_id,match_id' })
      if (pe) throw pe
      const { error: se } = await supabase.from('prediction_submissions').upsert(
        { user_id: user.id, matchday_id: MATCHDAY_ID, tournament_id: TOURNAMENT_ID, submitted_at: new Date().toISOString() },
        { onConflict: 'user_id,matchday_id' }
      )
      if (se) throw se
      setLocked(true)
      setMsg({ type: 'success', text: '¡Pronósticos enviados y bloqueados correctamente!' })
      load()
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message ?? 'Error al guardar. Intentá de nuevo.' })
    } finally { setSaving(false) }
  }

  const grouped = matches.reduce<Record<string, Match[]>>((acc, m) => {
    const k = m.group_name ?? 'Sin grupo'
    acc[k] = [...(acc[k] ?? []), m]; return acc
  }, {})

  if (loading) return (
    <div className="min-h-screen bg-vm-black flex items-center justify-center">
      <div className="flex items-center gap-3 text-vm-gray">
        <div className="w-5 h-5 border-2 border-vm-orange border-t-transparent rounded-full animate-spin" />
        Cargando pronósticos...
      </div>
    </div>
  )

  if (profile?.status === 'pending') return (
    <div className="min-h-screen bg-vm-black">
      <div className="h-1 bg-brand-gradient" />
      <Navbar userAlias={profile.alias} />
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-vm-warning/10 border border-vm-warning/25 rounded-full flex items-center justify-center mx-auto mb-4">
          <Clock size={32} className="text-vm-warning" />
        </div>
        <h1 className="text-xl font-bold text-vm-white mb-2">Cuenta pendiente de aprobación</h1>
        <p className="text-vm-gray text-sm leading-relaxed">
          El administrador está revisando tu solicitud. Te avisaremos por WhatsApp cuando puedas pronosticar.
        </p>
      </div>
    </div>
  )

  const doubleMatch  = matches.find(m => m.id === doubleId)
  const filledCount  = Object.values(form).filter(f => f.home !== '' && f.away !== '').length
  const totalPoints  = Object.values(preds).reduce((s, p) => s + (p.points_earned ?? 0), 0)

  return (
    <div className="min-h-screen bg-vm-black">
      <div className="h-1 bg-brand-gradient" />
      <Navbar userAlias={profile?.alias ?? undefined} />

      <div className="max-w-2xl mx-auto px-4 py-6 pb-44">
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-2xl font-black text-vm-white">Mis Pronósticos</h1>
          <p className="text-vm-gray text-sm mt-0.5">Segunda Fecha · Fase de Grupos · Mundial 2026</p>
        </div>

        {/* Locked banner */}
        {locked && (
          <div className="flex items-center gap-3 bg-vm-success/8 border border-vm-success/25 rounded-2xl p-4 mb-5">
            <Lock size={20} className="text-vm-success shrink-0" />
            <div className="flex-1">
              <p className="text-vm-success font-bold text-sm">Pronósticos bloqueados</p>
              <p className="text-vm-gray text-xs">Enviaste tus pronósticos. No podés modificarlos.</p>
            </div>
            {totalPoints > 0 && (
              <div className="text-right shrink-0">
                <div className="text-vm-orange font-black text-xl">{totalPoints}</div>
                <div className="text-vm-gray text-xs">pts</div>
              </div>
            )}
          </div>
        )}

        {/* Double indicator */}
        {!locked && (
          <div className="bg-vm-dark border border-vm-orange/25 rounded-2xl p-4 mb-5">
            <div className="flex items-center gap-2 mb-1">
              <Star size={15} className="text-vm-orange" fill="currentColor" />
              <span className="text-vm-orange font-bold text-sm">Partido Doble</span>
              <span className="bg-vm-orange text-white text-xs font-black px-2 py-0.5 rounded-full ml-1">×2</span>
            </div>
            <p className="text-vm-gray text-xs">
              {doubleMatch
                ? <span className="text-vm-white">⭐ {doubleMatch.home_team} vs {doubleMatch.away_team}</span>
                : 'Tocá la ★ en el partido que querés que cuente el doble de puntos.'
              }
            </p>
          </div>
        )}

        {/* Matches */}
        <div className="space-y-7">
          {Object.entries(grouped).map(([group, gm]) => (
            <div key={group}>
              {/* Group label */}
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-black text-vm-orange tracking-[0.2em] uppercase bg-vm-orange/10 border border-vm-orange/20 px-3 py-1 rounded-full">
                  {group}
                </span>
                <div className="flex-1 h-px bg-vm-border" />
              </div>

              <div className="space-y-2.5">
                {gm.map(match => {
                  const pred         = preds[match.id]
                  const f            = form[match.id] ?? { home: '', away: '' }
                  const isDouble     = doubleId === match.id
                  const isMatchLocked = locked || match.status === 'finished' || match.status === 'live'
                  const kickoff      = new Date(match.kickoff_time)

                  return (
                    <div key={match.id} className={clsx(
                      'rounded-2xl border transition-all',
                      isDouble
                        ? 'bg-vm-dark border-vm-orange/40 shadow-orange-sm'
                        : 'bg-vm-card border-vm-border'
                    )}>
                      {/* Orange top strip for double */}
                      {isDouble && <div className="h-0.5 bg-brand-gradient rounded-t-2xl" />}

                      <div className="p-4">
                        {/* Match meta row */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-vm-gray text-xs">
                            {format(kickoff, 'EEE d MMM · HH:mm', { locale: es })}
                          </span>
                          <div className="flex items-center gap-2">
                            {/* Points badge */}
                            {pred?.result_type && (
                              <span className={clsx('text-xs font-black px-2.5 py-0.5 rounded-full border',
                                pred.result_type === 'exact'   ? 'bg-vm-orange/15 text-vm-orange border-vm-orange/30' :
                                pred.result_type === 'correct' ? 'bg-vm-success/15 text-vm-success border-vm-success/30' :
                                'bg-vm-danger/10 text-vm-danger border-vm-danger/20'
                              )}>
                                {pred.result_type === 'exact'   ? `+${pred.points_earned} Exacto` :
                                 pred.result_type === 'correct' ? `+${pred.points_earned} Correcto` :
                                 '0 pts'}
                              </span>
                            )}
                            {/* Double toggle */}
                            {!isMatchLocked && (
                              <button
                                onClick={() => setDoubleId(p => p === match.id ? null : match.id)}
                                title="Partido Doble"
                                className={clsx(
                                  'w-8 h-8 rounded-lg flex items-center justify-center transition-all',
                                  isDouble
                                    ? 'bg-vm-orange text-white shadow-orange-sm'
                                    : 'bg-vm-dark border border-vm-border text-vm-gray hover:border-vm-orange/40 hover:text-vm-orange'
                                )}
                              >
                                <Star size={14} fill={isDouble ? 'currentColor' : 'none'} />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Teams + score inputs */}
                        <div className="flex items-center gap-2">
                          {/* Home */}
                          <div className="flex-1 flex items-center justify-end gap-2 min-w-0">
                            <span className="text-vm-white font-bold text-sm text-right leading-tight truncate">
                              {match.home_team}
                            </span>
                            <span className="text-2xl shrink-0">{match.home_team_flag}</span>
                          </div>

                          {/* Score inputs */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            <input
                              type="number" min="0" max="99" inputMode="numeric"
                              value={f.home}
                              onChange={e => handleScore(match.id, 'home', e.target.value)}
                              disabled={isMatchLocked}
                              className={clsx(
                                'w-[54px] h-[54px] text-center text-[1.6rem] font-black rounded-xl border-2 transition-all focus:outline-none',
                                '[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
                                isMatchLocked
                                  ? 'bg-vm-dark border-vm-border text-vm-grayMid cursor-not-allowed'
                                  : isDouble
                                  ? 'bg-vm-dark border-vm-orange text-vm-white focus:shadow-orange-sm focus:border-vm-orangeHov'
                                  : 'bg-vm-dark border-vm-grayDk text-vm-white hover:border-vm-grayMid focus:border-vm-orange'
                              )}
                            />
                            <span className="text-vm-orange font-black text-xl leading-none select-none">–</span>
                            <input
                              type="number" min="0" max="99" inputMode="numeric"
                              value={f.away}
                              onChange={e => handleScore(match.id, 'away', e.target.value)}
                              disabled={isMatchLocked}
                              className={clsx(
                                'w-[54px] h-[54px] text-center text-[1.6rem] font-black rounded-xl border-2 transition-all focus:outline-none',
                                '[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
                                isMatchLocked
                                  ? 'bg-vm-dark border-vm-border text-vm-grayMid cursor-not-allowed'
                                  : isDouble
                                  ? 'bg-vm-dark border-vm-orange text-vm-white focus:shadow-orange-sm focus:border-vm-orangeHov'
                                  : 'bg-vm-dark border-vm-grayDk text-vm-white hover:border-vm-grayMid focus:border-vm-orange'
                              )}
                            />
                          </div>

                          {/* Away */}
                          <div className="flex-1 flex items-center gap-2 min-w-0">
                            <span className="text-2xl shrink-0">{match.away_team_flag}</span>
                            <span className="text-vm-white font-bold text-sm leading-tight truncate">
                              {match.away_team}
                            </span>
                          </div>
                        </div>

                        {/* Official result */}
                        {match.home_score !== null && match.away_score !== null && (
                          <div className="mt-3 pt-3 border-t border-vm-border text-center text-xs text-vm-gray">
                            Resultado oficial:{' '}
                            <span className="text-vm-white font-bold">
                              {match.home_score} – {match.away_score}
                            </span>
                          </div>
                        )}

                        {/* Double label */}
                        {isDouble && (
                          <div className="mt-2 flex items-center justify-center gap-1.5">
                            <Star size={11} className="text-vm-orange" fill="currentColor" />
                            <span className="text-vm-orange text-xs font-bold tracking-wide">
                              PARTIDO DOBLE — Vale el doble de puntos
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Feedback message */}
        {msg && (
          <div className={clsx(
            'flex items-start gap-2.5 rounded-2xl p-4 mt-6 border',
            msg.type === 'success'
              ? 'bg-vm-success/8 border-vm-success/25 text-vm-success'
              : 'bg-vm-danger/8 border-vm-danger/25 text-vm-danger'
          )}>
            {msg.type === 'success'
              ? <CheckCircle size={18} className="shrink-0 mt-0.5" />
              : <AlertCircle size={18} className="shrink-0 mt-0.5" />}
            <p className="text-sm font-medium">{msg.text}</p>
          </div>
        )}
      </div>

      {/* ── STICKY SUBMIT BAR ─────────────────────────────────────── */}
      {!locked && (
        <div className="fixed bottom-0 left-0 right-0 z-40">
          <div className="bg-vm-black/95 backdrop-blur-md border-t border-vm-border">
            <div className="max-w-2xl mx-auto px-4 py-3">
              {/* Progress */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1 h-1.5 bg-vm-dark rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-gradient rounded-full transition-all duration-300"
                    style={{ width: `${matches.length ? (filledCount / matches.length) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-vm-gray text-xs shrink-0">
                  <span className="text-vm-white font-bold">{filledCount}</span>/{matches.length}
                </span>
                {doubleId
                  ? <span className="text-vm-orange text-xs font-bold flex items-center gap-1 shrink-0"><Star size={11} fill="currentColor" /> Doble</span>
                  : <span className="text-vm-warning text-xs shrink-0">⚠ Sin Doble</span>
                }
              </div>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleSubmit}
                loading={saving}
                iconLeft={<Lock size={16} />}
              >
                Enviar y Bloquear Pronósticos
              </Button>
              <p className="text-vm-grayMid text-xs text-center mt-1.5">Esta acción es irreversible — no podrás modificar</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
