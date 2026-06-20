'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { Mail, Lock, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const router  = useRouter()
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [form,    setForm]    = useState({ email: '', password: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: form.email, password: form.password,
      })
      if (signInError) { setError('Email o contraseña incorrectos.'); return }
      const { data: profile } = await supabase
        .from('profiles').select('role, status').eq('id', data.user.id).single()
      if (profile?.role === 'admin')          router.push('/admin/dashboard')
      else if (profile?.status === 'pending') router.push('/pending')
      else if (profile?.status === 'rejected') { setError('Tu solicitud fue rechazada. Contactá al administrador.'); await supabase.auth.signOut() }
      else                                     router.push('/predictions')
    } catch {
      setError('Error inesperado. Intentá de nuevo.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-vm-black flex">
      {/* Left decorative panel — desktop only */}
      <div className="hidden lg:flex flex-col items-center justify-center w-2/5 bg-vm-dark border-r border-vm-border p-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-brand-gradient" />
        <div className="absolute inset-0 bg-gradient-to-b from-vm-orange/5 to-transparent pointer-events-none" />
        <div className="relative text-center">
          <Image src="/logo.jpg" alt="El Vestuario" width={140} height={140} className="rounded-2xl shadow-orange mx-auto mb-8" priority />
          <h2 className="text-3xl font-black text-vm-white mb-2">EL VESTUARIO<br /><span className="text-vm-orange">MUNDIAL</span></h2>
          <p className="text-vm-gray text-sm mt-3 leading-relaxed max-w-xs">
            El prode oficial de la Segunda Fecha de la Fase de Grupos del Mundial 2026.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 text-center">
            {[
              { val: '24', lbl: 'Partidos' },
              { val: '12', lbl: 'Grupos' },
              { val: '10', lbl: 'Pts. Exacto Doble' },
              { val: '5',  lbl: 'Pts. Exacto' },
            ].map(({ val, lbl }) => (
              <div key={lbl} className="bg-vm-card border border-vm-border rounded-xl p-3">
                <div className="text-2xl font-black text-vm-orange">{val}</div>
                <div className="text-vm-gray text-xs mt-0.5">{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm animate-slide-up">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Image src="/logo.jpg" alt="El Vestuario" width={72} height={72} className="rounded-xl shadow-orange mx-auto mb-3" priority />
            <h1 className="text-xl font-black text-vm-white">
              <span className="text-vm-orange">EL </span>VESTUARIO MUNDIAL
            </h1>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-black text-vm-white">Bienvenido 👋</h2>
            <p className="text-vm-gray text-sm mt-1">Ingresá con tu cuenta para ver tus pronósticos</p>
          </div>

          <div className="bg-vm-card border border-vm-border rounded-2xl p-6 shadow-card">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-vm-gray uppercase tracking-wide mb-1.5">Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray pointer-events-none" />
                  <input type="email" value={form.email}
                    onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    placeholder="tu@email.com" required
                    className="input-vm pl-9"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-vm-gray uppercase tracking-wide mb-1.5">Contraseña</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray pointer-events-none" />
                  <input type="password" value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    placeholder="••••••••" required
                    className="input-vm pl-9"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-vm-danger/8 border border-vm-danger/25 rounded-xl p-3">
                  <AlertCircle size={15} className="text-vm-danger shrink-0" />
                  <p className="text-vm-danger text-sm">{error}</p>
                </div>
              )}

              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                Ingresar
              </Button>
            </form>
          </div>

          <p className="text-center text-vm-gray text-sm mt-5">
            ¿No tenés cuenta?{' '}
            <Link href="/auth/register" className="text-vm-orange hover:underline font-semibold">
              Inscribirme
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
