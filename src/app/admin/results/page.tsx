'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import type { Match } from '@/types/database'
import { ArrowLeft, Save, CheckCircle, AlertCircle, Calculator, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { clsx } from 'clsx'

const MATCHDAY_ID = 'b1b2c3d4-0000-0000-0000-000000000001'

export default function AdminResults() {
  const [matches,  setMatches]  = useState<Match[]>([])
  const [results,  setResults]  = useState<Record<string, { home: string; away: string }>>({})
  const [saving,   setSaving]   = useState<string | null>(null)
  const [msgMap,   setMsgMap]   = useState<Record<string, 'success' | 'error'>>({})
  const [loading,  setLoading]  = useState(true)
  const [recalcAll,setRecalcAll]= useState(false)

  const load = async () => {
    const { data } = await supabase
      .from('matches').select('*')
      .eq('matchday_id', MATCHDAY_ID)
      .order('group_name').order('match_number')
    setMatches(data ?? [])
    const init: Record<string, { home: string; away: string }> = {}
    for (const m of (data ?? [])) {
      init[m.id] = {
        home: m.home_score !== null ? String(m.home_score) : '',
        away: m.away_score !== null ? String(m.away_score) : '',
      }
    }
    setResults(init)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const saveResult = async (matchId: string) => {
    const r = results[matchId]
    if (r.home === '' || r.away === '') {
      setMsgMap(p => ({ ...p, [matchId]: 'error' }))
      setTimeout(() => setMsgMap(p => { const n = { ...p }; delete n[matchId]; return n }), 3000)
      return
    }
    setSaving(matchId)
    const { error: matchErr } = await supabase
      .from('matches')
      .update({ home_score: parseInt(r.home), away_score: parseInt(r.away), status: 'finished' })
      .eq('id', matchId)
    if (!matchErr) {
      const { error: scoreErr } = await supabase.rpc('score_match', { p_match_id: matchId })
      setMsgMap(p => ({ ...p, [matchId]: scoreErr ? 'error' : 'success' }))
    } else {
      setMsgMap(p => ({ ...p, [matchId]: 'error' }))
    }
    setSaving(null)
    await load()
    setTimeout(() => setMsgMap(p => { const n = { ...p }; delete n[matchId]; return n }), 4000)
  }

  const handleRecalcAll = async () => {
    setRecalcAll(true)
    const finished = matches.filter(m => m.status === 'finished')
    for (const m of finished) {
      await supabase.rpc('score_match', { p_match_id: m.id })
    }
    setRecalcAll(false)
    await load()
  }

  const grouped = matches.reduce<Record<string, Match[]>>((acc, m) => {
    const k = m.group_name ?? 'Sin grupo'
    acc[k] = [...(acc[k] ?? []), m]; return acc
  }, {})

  const finishedCount = matches.filter(m => m.status === 'finished').length

  return (
    <div className="min-h-screen bg-vm-black">
      <div className="h-1 bg-brand-gradient" />

      <nav className="bg-vm-black border-b border-vm-border sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/admin/dashboard"
            className="w-9 h-9 rounded-xl bg-vm-card border border-vm-border flex items-center justify-center text-vm-gray hover:text-vm-white hover:border-vm-orange/30 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div className="flex-1">
            <h1 className="text-vm-white font-black text-sm leading-tight">Cargar Resultados Oficiales</h1>
            <p className="text-vm-orange text-xs">Admin · El Vestuario Mundial</p>
          </div>
          <button onClick={handleRecalcAll} disabled={recalcAll || finishedCount === 0}
            className="flex items-center gap-1.5 px-3 py-2 bg-vm-card border border-vm-border rounded-xl text-xs text-vm-gray hover:text-vm-white hover:border-vm-orange/30 disabled:opacity-40 transition-colors">
            <RefreshCw size={13} className={recalcAll ? 'animate-spin text-vm-orange' : ''} />
            Recalcular todo
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Info + progress */}
        <div className="grid sm:grid-cols-2 gap-3 mb-6">
          <div className="flex items-start gap-3 bg-vm-orange/8 border border-vm-orange/20 rounded-2xl p-4">
            <Calculator size={18} className="text-vm-orange shrink-0 mt-0.5" />
            <div>
              <p className="text-vm-orange font-bold text-sm">Carga automática</p>
              <p className="text-vm-gray text-xs leading-relaxed">
                Al guardar cada resultado, los puntos y el ranking se recalculan automáticamente.
              </p>
            </div>
          </div>
          <div className="bg-vm-card border border-vm-border rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-vm-white text-sm font-semibold">Progreso</span>
              <span className="text-vm-orange font-black">{finishedCount}/{matches.length}</span>
            </div>
            <div className="h-2 bg-vm-dark rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-gradient rounded-full transition-all"
                style={{ width: matches.length ? `${(finishedCount / matches.length) * 100}%` : '0%' }}
              />
            </div>
            <p className="text-vm-gray text-xs mt-1.5">
              {matches.length - finishedCount} partido{matches.length - finishedCount !== 1 ? 's' : ''} pendiente{matches.length - finishedCount !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-vm-gray animate-pulse">Cargando partidos...</div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([group, gm]) => (
              <div key={group}>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-black text-vm-orange tracking-[0.2em] uppercase bg-vm-orange/10 border border-vm-orange/20 px-3 py-1 rounded-full">
                    {group}
                  </span>
                  <div className="flex-1 h-px bg-vm-border" />
                </div>
                <div className="space-y-2.5">
                  {gm.map(match => {
                    const r  = results[match.id] ?? { home: '', away: '' }
                    const s  = saving === match.id
                    const m  = msgMap[match.id]
                    const ok = match.status === 'finished'

                    return (
                      <div key={match.id} className={clsx(
                        'bg-vm-card border rounded-2xl p-4 transition-all',
                        ok ? 'border-vm-success/25' : 'border-vm-border'
                      )}>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-vm-gray text-xs">
                            {format(new Date(match.kickoff_time), 'EEE d MMM · HH:mm', { locale: es })}
                            <span className="text-vm-grayMid ml-2">#{match.match_number}</span>
                          </span>
                          {ok && (
                            <span className="text-xs bg-vm-success/10 text-vm-success border border-vm-success/25 px-2.5 py-0.5 rounded-full font-bold">
                              ✓ Finalizado
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          {/* Home */}
                          <div className="flex-1 flex items-center justify-end gap-2 min-w-0">
                            <span className="text-vm-white font-bold text-sm truncate text-right">{match.home_team}</span>
                            <span className="text-2xl shrink-0">{match.home_team_flag}</span>
                          </div>
                          {/* Inputs */}
                          <div className="flex items-center gap-2 shrink-0">
                            <input type="number" min="0" max="99" inputMode="numeric" value={r.home}
                              onChange={e => setResults(p => ({ ...p, [match.id]: { ...p[match.id], home: e.target.value.replace(/\D/g, '').slice(0, 2) } }))}
                              className="w-13 h-12 text-center text-xl font-black bg-vm-dark border-2 border-vm-border rounded-xl text-white focus:outline-none focus:border-vm-orange transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              style={{ width: '52px' }}
                            />
                            <span className="text-vm-orange font-black text-lg">–</span>
                            <input type="number" min="0" max="99" inputMode="numeric" value={r.away}
                              onChange={e => setResults(p => ({ ...p, [match.id]: { ...p[match.id], away: e.target.value.replace(/\D/g, '').slice(0, 2) } }))}
                              className="w-13 h-12 text-center text-xl font-black bg-vm-dark border-2 border-vm-border rounded-xl text-white focus:outline-none focus:border-vm-orange transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              style={{ width: '52px' }}
                            />
                          </div>
                          {/* Away */}
                          <div className="flex-1 flex items-center gap-2 min-w-0">
                            <span className="text-2xl shrink-0">{match.away_team_flag}</span>
                            <span className="text-vm-white font-bold text-sm truncate">{match.away_team}</span>
                          </div>
                          {/* Save */}
                          <button onClick={() => saveResult(match.id)} disabled={!!s || !!saving}
                            className={clsx(
                              'shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-40',
                              m === 'success' ? 'bg-vm-success/10 text-vm-success border border-vm-success/25' :
                              m === 'error'   ? 'bg-vm-danger/10 text-vm-danger border border-vm-danger/25' :
                              'bg-vm-orange/10 text-vm-orange border border-vm-orange/25 hover:bg-vm-orange/20'
                            )}>
                            {s
                              ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              : m === 'success' ? <CheckCircle size={15} />
                              : m === 'error'   ? <AlertCircle size={15} />
                              : <Save size={15} />}
                            <span className="hidden sm:inline">
                              {s ? '' : m === 'success' ? '¡Guardado!' : m === 'error' ? 'Error' : 'Guardar'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
