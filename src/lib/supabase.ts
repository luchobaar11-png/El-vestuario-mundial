import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client-side Supabase client (singleton)
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

// Server-side admin client — uses service role key
// Only for API routes and server components, NEVER expose to the browser
export function createAdminClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')
  }
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}

// WhatsApp notification queue helper (simulated — replace with real API)
export async function queueWhatsAppNotification(
  userId: string,
  type: string,
  message: string,
  metadata: Record<string, unknown> = {}
) {
  const { data, error } = await supabase.rpc('queue_whatsapp_notification', {
    p_user_id: userId,
    p_type: type,
    p_message: message,
    p_metadata: metadata,
  })
  if (error) console.error('Notification queue error:', error)
  return { data, error }
}
