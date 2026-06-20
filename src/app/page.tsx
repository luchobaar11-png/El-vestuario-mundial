import Link from 'next/link'
import Image from 'next/image'
import { Logo } from '@/components/ui/Logo'
import { Trophy, Star, Shield, Clock, Users, CheckCircle, Zap, ChevronRight } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-vm-black">

      {/* ── HERO ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 bg-hero-gradient" />
        {/* Orange glow top center */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-vm-orange/8 rounded-full blur-3xl pointer-events-none" />

        {/* Orange top line */}
        <div className="h-1 bg-brand-gradient" />

        <div className="relative max-w-4xl mx-auto px-4 pt-16 pb-20 text-center">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-vm-orange/20 blur-2xl rounded-full scale-150" />
              <Image
                src="/logo.jpg"
                alt="El Vestuario Mundial"
                width={120}
                height={120}
                className="relative rounded-2xl shadow-orange"
                priority
              />
            </div>
          </div>

          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 bg-vm-orange/10 border border-vm-orange/25 rounded-full px-4 py-1.5 mb-6">
            <span className="w-1.5 h-1.5 bg-vm-orange rounded-full animate-pulse" />
            <span className="text-vm-orange text-xs font-bold tracking-widest uppercase">Mundial 2026 · Segunda Fecha</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-vm-white leading-[0.95] tracking-tight mb-4 text-balance">
            EL VESTUARIO<br />
            <span className="text-brand">MUNDIAL</span>
          </h1>

          <p className="text-vm-gray text-lg md:text-xl max-w-lg mx-auto mb-10 leading-relaxed">
            El prode más competitivo de la Segunda Fecha.<br />
            Pronosticá, elegí tu <span className="text-vm-orange font-bold">Partido Doble</span> y subí al podio.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-vm-orange text-white font-black text-lg rounded-2xl hover:bg-vm-orangeHov shadow-orange hover:shadow-orange-lg transition-all active:scale-95">
              <Star size={20} />
              Inscribirme Ahora
              <ChevronRight size={18} />
            </Link>
            <Link href="/ranking"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-vm-card border border-vm-border text-vm-white font-bold text-lg rounded-2xl hover:border-vm-orange/40 transition-all active:scale-95">
              <Trophy size={20} />
              Ver Ranking
            </Link>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ───────────────────────────────────────── */}
      <div className="border-y border-vm-border bg-vm-dark">
        <div className="max-w-4xl mx-auto px-4 py-5 grid grid-cols-3 divide-x divide-vm-border">
          {[
            { value: '24', label: 'Partidos' },
            { value: '12', label: 'Grupos' },
            { value: '2ª', label: 'Fecha' },
          ].map(({ value, label }) => (
            <div key={label} className="text-center px-4">
              <div className="text-3xl md:text-4xl font-black text-vm-orange">{value}</div>
              <div className="text-xs text-vm-gray font-semibold uppercase tracking-wider mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── PUNTUACIÓN ──────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-vm-orange/10 border border-vm-orange/20 rounded-full px-3 py-1 mb-3">
            <Zap size={13} className="text-vm-orange" />
            <span className="text-vm-orange text-xs font-bold uppercase tracking-widest">Sistema de puntos</span>
          </div>
          <h2 className="text-3xl font-black text-vm-white">¿Cómo se puntúa?</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {/* Normal */}
          <div className="bg-vm-card border border-vm-border rounded-2xl p-6">
            <p className="text-vm-gray text-xs font-bold uppercase tracking-widest mb-4">Partidos normales</p>
            <div className="space-y-3">
              {[
                { pts: '5', label: 'Marcador exacto', sub: 'ej: 2-1 acertás 2-1', color: 'text-vm-orange' },
                { pts: '2', label: 'Resultado correcto', sub: 'ganador o empate', color: 'text-vm-white' },
                { pts: '0', label: 'Error',             sub: 'resultado incorrecto', color: 'text-vm-gray' },
              ].map(({ pts, label, sub, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className={`text-3xl font-black w-10 shrink-0 ${color}`}>{pts}</span>
                  <div>
                    <div className="text-vm-white text-sm font-semibold">{label}</div>
                    <div className="text-vm-gray text-xs">{sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Doble */}
          <div className="bg-vm-card border border-vm-orange/35 rounded-2xl p-6 shadow-orange relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-vm-orange/5 rounded-full blur-2xl" />
            <div className="flex items-start justify-between mb-4">
              <p className="text-vm-orange text-xs font-bold uppercase tracking-widest">Partido Doble</p>
              <span className="bg-vm-orange text-white text-xs font-black px-2.5 py-1 rounded-full">×2</span>
            </div>
            <p className="text-vm-gray text-xs mb-4">Un solo partido por participante — elegilo bien</p>
            <div className="space-y-3">
              {[
                { pts: '10', label: 'Marcador exacto', color: 'text-vm-orange' },
                { pts: '4',  label: 'Resultado correcto', color: 'text-vm-white' },
                { pts: '0',  label: 'Error',             color: 'text-vm-gray' },
              ].map(({ pts, label, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className={`text-3xl font-black w-10 shrink-0 ${color}`}>{pts}</span>
                  <div className="text-vm-white text-sm font-semibold">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CÓMO PARTICIPAR ─────────────────────────────────── */}
      <section className="bg-vm-dark border-y border-vm-border py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-vm-white">¿Cómo participar?</h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { icon: Users,       num: '01', title: 'Registrate',        desc: 'Completá el formulario con tu alias y WhatsApp' },
              { icon: CheckCircle, num: '02', title: 'Esperá aprobación', desc: 'El admin confirma tu cuenta por WhatsApp' },
              { icon: Star,        num: '03', title: 'Pronosticá',        desc: 'Ingresá todos los resultados y elegí tu Doble' },
              { icon: Trophy,      num: '04', title: 'Competí',           desc: 'Seguí el ranking en tiempo real' },
            ].map(({ icon: Icon, num, title, desc }) => (
              <div key={num} className="text-center group">
                <div className="w-14 h-14 rounded-2xl bg-vm-orange/10 border border-vm-orange/20 flex items-center justify-center mx-auto mb-3 group-hover:bg-vm-orange/20 transition-colors">
                  <Icon size={22} className="text-vm-orange" />
                </div>
                <div className="text-vm-orange/50 text-xs font-black mb-1">{num}</div>
                <div className="text-vm-white font-bold text-sm mb-1">{title}</div>
                <div className="text-vm-gray text-xs leading-relaxed">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── REGLAS ──────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-black text-vm-white mb-6 text-center">Reglas importantes</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {[
            { icon: Shield, text: 'Al presionar "Enviar", tus pronósticos quedan bloqueados definitivamente. No hay modificaciones.' },
            { icon: Clock,  text: 'Cada partido cierra a su hora exacta de inicio. No se aceptan cambios tardíos.' },
            { icon: Star,   text: 'Elegís exactamente 1 Partido Doble. Una vez enviado, no puede cambiarse.' },
            { icon: Trophy, text: 'El ranking es público pero los pronósticos individuales son privados — nadie ve los tuyos.' },
          ].map(({ icon: Icon, text }, i) => (
            <div key={i} className="flex gap-3 bg-vm-card border border-vm-border rounded-xl p-4 hover:border-vm-orange/20 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-vm-orange/10 flex items-center justify-center shrink-0">
                <Icon size={16} className="text-vm-orange" />
              </div>
              <p className="text-vm-gray text-sm leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA FINAL ───────────────────────────────────────── */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-vm-orange/5 to-transparent" />
        <div className="relative text-center">
          <h2 className="text-3xl font-black text-vm-white mb-3">¿Listo para competir?</h2>
          <p className="text-vm-gray mb-8">Inscribite ahora y completá tus pronósticos antes del cierre.</p>
          <Link href="/auth/register"
            className="inline-flex items-center gap-2.5 px-10 py-5 bg-vm-orange text-white font-black text-xl rounded-2xl hover:bg-vm-orangeHov shadow-orange hover:shadow-orange-lg transition-all active:scale-95">
            <Star size={22} />
            ¡Quiero Participar!
          </Link>
          <p className="text-vm-gray text-sm mt-4">
            ¿Ya tenés cuenta?{' '}
            <Link href="/auth/login" className="text-vm-orange hover:underline">Iniciá sesión</Link>
          </p>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer className="border-t border-vm-border bg-vm-dark py-8">
        <div className="max-w-4xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo size="sm" />
          <p className="text-vm-gray text-sm text-center">
            © 2026 El Vestuario Mundial · Todos los derechos reservados
          </p>
          <Link href="/ranking" className="text-vm-orange text-sm font-semibold hover:underline">
            Ver Ranking →
          </Link>
        </div>
      </footer>
    </main>
  )
}
