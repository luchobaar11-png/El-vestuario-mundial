# EL VESTUARIO MUNDIAL — Guía de Despliegue Completa

## Stack tecnológico
- **Frontend:** Next.js 14 + TypeScript + Tailwind CSS
- **Backend/DB:** Supabase (PostgreSQL + Auth + RLS)
- **Hosting:** Vercel
- **Región recomendada:** Sao Paulo (gru1) — latencia mínima para Argentina

---

## PASO 1: Configurar Supabase

### 1.1 Crear proyecto
1. Ir a [supabase.com](https://supabase.com) → New Project
2. Nombre: `vestuario-mundial`
3. Región: **South America (São Paulo)**
4. Contraseña de BD: guardar en lugar seguro

### 1.2 Ejecutar migraciones
En el panel de Supabase → **SQL Editor**:

**a) Esquema principal** — pegar y ejecutar `supabase/migrations/001_schema.sql`

**b) Datos iniciales** — pegar y ejecutar `supabase/migrations/002_seed.sql`

### 1.3 Configurar Auth
En Supabase → Authentication → Settings:
- **Site URL:** `https://tu-dominio.vercel.app`
- **Redirect URLs:** `https://tu-dominio.vercel.app/**`
- Deshabilitar "Email confirmations" si querés agilizar el flujo de prueba
- (Opcional para producción) Habilitar confirmación de email

### 1.4 Obtener credenciales
En Supabase → Settings → API:
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (solo servidor)

### 1.5 Crear usuario administrador
Ejecutar en SQL Editor (reemplazar con tus datos):
```sql
-- Primero registrate en la app normalmente, luego ejecutar:
UPDATE public.profiles
SET role = 'admin', status = 'approved'
WHERE full_name = 'TU NOMBRE COMPLETO';
-- O por email:
UPDATE public.profiles
SET role = 'admin', status = 'approved'
WHERE id = (SELECT id FROM auth.users WHERE email = 'tu@email.com');
```

---

## PASO 2: Configurar el proyecto local

```bash
# Clonar/descargar el proyecto
cd vestuario-mundial

# Instalar dependencias
npm install

# Crear archivo de variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales de Supabase

# Correr en desarrollo
npm run dev
# Abrir http://localhost:3000
```

---

## PASO 3: Desplegar en Vercel

### 3.1 Desde GitHub (recomendado)
1. Subir el proyecto a un repositorio GitHub
2. Ir a [vercel.com](https://vercel.com) → New Project
3. Importar el repositorio
4. Framework: **Next.js** (detectado automáticamente)

### 3.2 Variables de entorno en Vercel
En Settings → Environment Variables, agregar:
```
NEXT_PUBLIC_SUPABASE_URL = https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJxxx...
SUPABASE_SERVICE_ROLE_KEY = eyJxxx...
```

### 3.3 Deploy
- Vercel hace deploy automáticamente al hacer push a `main`
- El primer deploy tarda ~2 minutos

---

## PASO 4: Configuración post-deploy

### 4.1 Actualizar URLs en Supabase
Con la URL de Vercel (`https://vestuario-mundial.vercel.app`):
- Authentication → Settings → Site URL
- Authentication → Settings → Redirect URLs

### 4.2 Verificar RLS
En Supabase → Authentication → Policies — verificar que todas las policies están activas.

### 4.3 Test end-to-end
1. Registrar un participante
2. Aprobarlo desde el panel admin
3. Ingresar pronósticos
4. Cargar un resultado oficial
5. Verificar que el ranking se actualiza

---

## PASO 5: Flujo de uso

### Administrador
1. Ir a `/admin/dashboard`
2. **Participantes pendientes** → Aprobar/Rechazar
3. **Cargar resultados** → `/admin/results` → ingresar marcadores → Guardar
4. El sistema recalcula puntos y ranking automáticamente

### Participante
1. Registrarse en `/auth/register`
2. Esperar aprobación (WhatsApp)
3. Ingresar en `/auth/login`
4. Completar pronósticos en `/predictions`
5. Elegir Partido Doble (1 solo, obligatorio)
6. Presionar **Enviar y Bloquear** — ¡definitivo!
7. Ver ranking en `/ranking`

---

## Sistema de puntuación (resumen)

| Resultado | Partido Normal | Partido Doble |
|-----------|---------------|---------------|
| Marcador exacto | 5 pts | 10 pts |
| Resultado correcto | 2 pts | 4 pts |
| Error | 0 pts | 0 pts |

**Desempate:** 1) Puntos → 2) Exactos → 3) Correctos → 4) Fecha de envío

---

## Estructura de carpetas

```
vestuario-mundial/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing page
│   │   ├── layout.tsx                  # Layout global
│   │   ├── auth/
│   │   │   ├── login/page.tsx          # Login
│   │   │   └── register/page.tsx       # Registro
│   │   ├── predictions/page.tsx        # Pronósticos
│   │   ├── ranking/page.tsx            # Tabla general
│   │   ├── profile/page.tsx            # Perfil propio
│   │   ├── pending/page.tsx            # Cuenta pendiente
│   │   └── admin/
│   │       ├── dashboard/page.tsx      # Panel admin
│   │       ├── participants/page.tsx   # Gestión usuarios
│   │       └── results/page.tsx        # Cargar resultados
│   ├── components/
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Logo.tsx
│   │       ├── Navbar.tsx
│   │       └── StatusBadge.tsx
│   ├── lib/
│   │   └── supabase.ts
│   ├── types/
│   │   └── database.ts
│   └── middleware.ts                   # Auth + protección de rutas
├── supabase/
│   └── migrations/
│       ├── 001_schema.sql              # Esquema completo
│       └── 002_seed.sql                # Datos iniciales
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── vercel.json
```

---

## Agregar logo real

Cuando tengas el logo oficial:
1. Guardarlo en `/public/logo.png` (o SVG)
2. Editar `src/components/ui/Logo.tsx`:
   - Reemplazar el `<svg>` placeholder por `<Image src="/logo.png" ... />`
3. Actualizar favicon: reemplazar `/public/favicon.ico`

---

## Integración WhatsApp (futuro)

El sistema ya almacena el número en `profiles.whatsapp`.
Para activar notificaciones reales:

### Opción A: Twilio WhatsApp API
```bash
npm install twilio
```
```ts
// src/lib/whatsapp.ts
import twilio from 'twilio'
const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN)

export async function sendWhatsApp(to: string, message: string) {
  await client.messages.create({
    from: 'whatsapp:+14155238886', // Sandbox Twilio
    to: `whatsapp:${to}`,
    body: message
  })
}
```

### Opción B: WhatsApp Business API (Meta)
Requiere cuenta Business verificada.
Documentación: https://developers.facebook.com/docs/whatsapp

### Hooks sugeridos
- **Aprobación:** llamar desde `/admin/participants` al aprobar
- **Recordatorio:** cron job 2h antes del cierre de la fecha
- **Resultados:** llamar desde `/admin/results` al guardar marcador

---

## Agregar más torneos

1. Insertar en `tournaments` con nuevo slug
2. Insertar `matchdays` vinculados
3. Insertar `matches` vinculados
4. Actualizar las constantes `TOURNAMENT_ID` y `MATCHDAY_ID` en:
   - `src/app/predictions/page.tsx`
   - `src/app/ranking/page.tsx`
   - `src/app/profile/page.tsx`

(En una versión más avanzada, esto se parametriza via URL: `/tournament/[slug]/predictions`)

---

## Mantenimiento y seguridad

- Las RLS policies garantizan que un participante **nunca** puede ver pronósticos ajenos
- El campo `is_locked = true` y el registro en `prediction_submissions` son la doble barrera contra edición post-envío
- Los resultados oficiales solo pueden cargarse mediante la función `score_match()` que valida como SECURITY DEFINER
- Los audit logs registran todas las acciones clave

---

## Soporte
Sistema desarrollado con Next.js 14 + Supabase.
Documentación de referencia:
- https://nextjs.org/docs
- https://supabase.com/docs
- https://tailwindcss.com/docs
