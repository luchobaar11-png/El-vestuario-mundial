'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { User, Phone, AtSign, Lock, Mail, AlertCircle, CheckCircle, Instagram } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep]       = useState<'form' | 'success'>('form')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [form, setForm] = useState({
    full_name: '', alias: '', email: '', password: '', whatsapp: '', instagram: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!form.full_name.trim() || !form.alias.trim() || !form.whatsapp.trim()) {
      setError('Nombre, alias y WhatsApp son obligatorios.')
      setLoading(false); return
    }
    if (form.alias.length < 3) {
      setError('El alias debe tener al menos 3 caracteres.')
      setLoading(false); return
    }
    if (!/^[a-zA-Z0-9_.\-]+$/.test(form.alias)) {
      setError('El alias solo puede contener letras, números, puntos, guiones y guiones bajos.')
      setLoading(false); return
    }
    if (form.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      setLoading(false); return
    }
    if (!form.whatsapp.startsWith('+')) {
      setError('Ingresá el WhatsApp con código de país, ej: +5491112345678')
      setLoading(false); return
    }

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name:  form.full_name.trim(),
            alias:      form.alias.trim().toLowerCase(),
            whatsapp:   form.whatsapp.trim(),
            instagram:  form.instagram.trim() || null,
          },
        },
      })

      if (signUpError) {
        if (signUpError.message.includes('already registered')) {
          setError('Este email ya está registrado. ¿Ya tenés cuenta?')
        } else if (signUpError.message.includes('duplicate key') || signUpError.message.includes('alias')) {
          setError('Ese alias ya está en uso. Elegí otro.')
        } else {
          setError(signUpError.message)
        }
        return
      }

      setStep('success')
    } catch {
      setError('Error inesperado. Intentá de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-vm-dark flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center animate-slide-up">
          <div className="w-20 h-20 bg-vm-success/20 border border-vm-success/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-vm-success" />
          </div>
          <h1 className="text-2xl font-bold text-vm-white mb-2">¡Solicitud enviada!</h1>
          <p className="text-vm-gray mb-2">Tu inscripción fue recibida. El administrador la revisará en breve.</p>
          <p className="text-vm-gray text-sm mb-6">
            📱 Te notificaremos en: <strong className="text-vm-white">{form.whatsapp}</strong>
          </p>
          <div className="bg-vm-card border border-vm-border rounded-xl p-4 mb-6 text-left">
            <p className="text-vm-gold font-bold text-sm mb-2">¿Qué sigue?</p>
            <ol className="text-vm-gray text-sm space-y-1 list-decimal list-inside">
              <li>El admin revisa tu solicitud</li>
              <li>Recibirás confirmación por WhatsApp</li>
              <li>Ingresás y completás tus pronósticos</li>
            </ol>
          </div>
          <Link href="/auth/login"
            className="inline-flex items-center gap-2 px-6 py-3 bg-vm-electric text-white font-semibold rounded-xl hover:bg-vm-sky transition-colors">
            Ir al login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-vm-dark flex items-center justify-center p-4">
      <div className="max-w-md w-full animate-slide-up">
        <div className="text-center mb-6">
          <Logo size="md" className="justify-center mb-4" />
          <h1 className="text-2xl font-bold text-vm-white">Inscripción</h1>
          <p className="text-vm-gray text-sm mt-1">Completá tu perfil para participar en el prode</p>
        </div>

        <div className="bg-vm-card border border-vm-border rounded-2xl p-6 shadow-card">
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Nombre completo */}
            <div>
              <label className="block text-xs font-semibold text-vm-gray uppercase tracking-wide mb-1.5">
                Nombre y apellido *
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray" />
                <input name="full_name" type="text" value={form.full_name} onChange={handleChange}
                  placeholder="Ej: Juan Pérez" required
                  className="w-full input-vm pl-9 pr-4 py-3 text-vm-white placeholder-vm-gray/40 focus:outline-none focus:border-vm-electric transition-colors text-sm" />
              </div>
            </div>

            {/* Alias */}
            <div>
              <label className="block text-xs font-semibold text-vm-gray uppercase tracking-wide mb-1.5">
                Alias de equipo * <span className="text-vm-gold normal-case font-normal">(visible en el ranking)</span>
              </label>
              <div className="relative">
                <AtSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray" />
                <input name="alias" type="text" value={form.alias} onChange={handleChange}
                  placeholder="lobosdefuego" required minLength={3} maxLength={25}
                  className="w-full input-vm pl-9 pr-4 py-3 text-vm-white placeholder-vm-gray/40 focus:outline-none focus:border-vm-electric transition-colors text-sm" />
              </div>
            </div>

            {/* WhatsApp */}
            <div>
              <label className="block text-xs font-semibold text-vm-gray uppercase tracking-wide mb-1.5">
                WhatsApp * <span className="text-vm-gray normal-case font-normal">(con código de país)</span>
              </label>
              <div className="relative">
                <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray" />
                <input name="whatsapp" type="tel" value={form.whatsapp} onChange={handleChange}
                  placeholder="+5491112345678" required
                  className="w-full input-vm pl-9 pr-4 py-3 text-vm-white placeholder-vm-gray/40 focus:outline-none focus:border-vm-electric transition-colors text-sm" />
              </div>
            </div>

            {/* Instagram */}
            <div>
              <label className="block text-xs font-semibold text-vm-gray uppercase tracking-wide mb-1.5">
                Instagram <span className="text-vm-gray normal-case font-normal">(opcional)</span>
              </label>
              <div className="relative">
                <Instagram size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray" />
                <input name="instagram" type="text" value={form.instagram} onChange={handleChange}
                  placeholder="@tuusuario"
                  className="w-full input-vm pl-9 pr-4 py-3 text-vm-white placeholder-vm-gray/40 focus:outline-none focus:border-vm-electric transition-colors text-sm" />
              </div>
            </div>

            <div className="border-t border-vm-border pt-4 space-y-4">
              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-vm-gray uppercase tracking-wide mb-1.5">Email *</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray" />
                  <input name="email" type="email" value={form.email} onChange={handleChange}
                    placeholder="tu@email.com" required
                    className="w-full input-vm pl-9 pr-4 py-3 text-vm-white placeholder-vm-gray/40 focus:outline-none focus:border-vm-electric transition-colors text-sm" />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-vm-gray uppercase tracking-wide mb-1.5">
                  Contraseña * <span className="text-vm-gray normal-case font-normal">(mín. 6 caracteres)</span>
                </label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vm-gray" />
                  <input name="password" type="password" value={form.password} onChange={handleChange}
                    placeholder="••••••••" required minLength={6}
                    className="w-full input-vm pl-9 pr-4 py-3 text-vm-white placeholder-vm-gray/40 focus:outline-none focus:border-vm-electric transition-colors text-sm" />
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-vm-danger/10 border border-vm-danger/30 rounded-xl p-3">
                <AlertCircle size={15} className="text-vm-danger shrink-0 mt-0.5" />
                <p className="text-vm-danger text-sm">{error}</p>
              </div>
            )}

            <Button type="submit" variant="gold" size="lg" fullWidth loading={loading}>
              Enviar solicitud de inscripción
            </Button>
          </form>
        </div>

        <p className="text-center text-vm-gray text-sm mt-5">
          ¿Ya tenés cuenta?{' '}
          <Link href="/auth/login" className="text-vm-sky hover:underline font-medium">Iniciá sesión</Link>
        </p>
      </div>
    </div>
  )
}
