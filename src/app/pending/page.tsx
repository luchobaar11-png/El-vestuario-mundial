'use client'
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import { Clock, Phone, LogOut, CheckCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function PendingPage() {
  const router = useRouter()
  const [whatsapp, setWhatsapp] = useState('')
  const [alias, setAlias]       = useState('')
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }

      const { data } = await supabase
        .from('profiles')
        .select('status, whatsapp, alias')
        .eq('id', user.id)
        .single()

      if (data?.status === 'approved') { router.push('/predictions'); return }
      if (data?.status === 'rejected') { router.push('/auth/login?reason=rejected'); return }

      setWhatsapp(data?.whatsapp ?? '')
      setAlias(data?.alias ?? '')
      setChecking(false)
    }
    check()

    // Poll every 30s in case admin approves while page is open
    const interval = setInterval(check, 30_000)
    return () => clearInterval(interval)
  }, [router])

  if (checking) return (
    <div className="min-h-screen bg-vm-black flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-vm-orange border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-vm-black flex flex-col">
      {/* Orange top line */}
      <div className="h-1 bg-brand-gradient" />

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-sm w-full text-center animate-slide-up">

          {/* Logo */}
          <div className="relative inline-block mb-8">
            <div className="absolute inset-0 bg-vm-orange/15 blur-2xl rounded-full scale-150" />
            <Image
              src="/logo.jpg"
              alt="El Vestuario Mundial"
              width={100}
              height={100}
              className="relative rounded-2xl shadow-orange mx-auto"
              priority
            />
          </div>

          {/* Status icon */}
          <div className="w-16 h-16 bg-vm-warning/10 border border-vm-warning/25 rounded-full flex items-center justify-center mx-auto mb-5">
            <Clock size={32} className="text-vm-warning" />
          </div>

          <h1 className="text-2xl font-black text-vm-white mb-2">
            Solicitud en revisión
          </h1>
          {alias && (
            <p className="text-vm-orange font-bold mb-3">@{alias}</p>
          )}
          <p className="text-vm-gray text-sm leading-relaxed mb-6">
            Tu inscripción fue recibida correctamente. El administrador revisará tu cuenta y
            te avisará por WhatsApp cuando puedas acceder.
          </p>

          {/* WhatsApp info */}
          {whatsapp && (
            <div className="flex items-center justify-center gap-2 bg-vm-card border border-vm-border rounded-xl p-4 mb-5">
              <Phone size={16} className="text-vm-success shrink-0" />
              <div className="text-left">
                <p className="text-vm-gray text-xs">Recibirás un mensaje en</p>
                <p className="text-vm-white font-bold text-sm">{whatsapp}</p>
              </div>
            </div>
          )}

          {/* Steps */}
          <div className="bg-vm-card border border-vm-border rounded-2xl p-5 mb-6 text-left">
            <p className="text-vm-orange font-bold text-xs uppercase tracking-widest mb-3">
              ¿Qué pasa ahora?
            </p>
            <div className="space-y-3">
              {[
                { done: true,  text: 'Solicitud enviada correctamente' },
                { done: false, text: 'El admin revisa tu solicitud' },
                { done: false, text: 'Recibís confirmación por WhatsApp' },
                { done: false, text: 'Ingresás y completás tus pronósticos' },
              ].map(({ done, text }, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    done ? 'bg-vm-success/20 border border-vm-success/40' : 'bg-vm-card border border-vm-border'
                  }`}>
                    {done
                      ? <CheckCircle size={12} className="text-vm-success" />
                      : <span className="w-1.5 h-1.5 rounded-full bg-vm-grayDk" />
                    }
                  </div>
                  <span className={`text-sm ${done ? 'text-vm-white' : 'text-vm-gray'}`}>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Auto-refresh note */}
          <p className="text-vm-gray text-xs mb-6">
            Esta página se actualiza automáticamente. Cuando seas aprobado, serás redirigido.
          </p>

          <button
            onClick={async () => { await supabase.auth.signOut(); router.push('/') }}
            className="flex items-center gap-2 mx-auto text-vm-gray hover:text-vm-danger text-sm transition-colors"
          >
            <LogOut size={14} />
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  )
}
