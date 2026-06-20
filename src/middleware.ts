import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Routes that require authentication
const PROTECTED = ['/predictions', '/ranking', '/profile', '/pending']
// Routes that require admin role
const ADMIN_ONLY = ['/admin']
// Routes only for unauthenticated users
const AUTH_ONLY  = ['/auth/login', '/auth/register']

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  const { data: { session } } = await supabase.auth.getSession()
  const path = req.nextUrl.pathname

  // Redirect unauthenticated users away from protected routes
  if (!session && PROTECTED.some(r => path.startsWith(r))) {
    return NextResponse.redirect(new URL('/auth/login', req.url))
  }

  if (!session && ADMIN_ONLY.some(r => path.startsWith(r))) {
    return NextResponse.redirect(new URL('/auth/login', req.url))
  }

  // Redirect logged-in users away from auth pages
  if (session && AUTH_ONLY.some(r => path.startsWith(r))) {
    return NextResponse.redirect(new URL('/predictions', req.url))
  }

  // For admin routes, verify role
  if (session && ADMIN_ONLY.some(r => path.startsWith(r))) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('id', session.user.id)
      .single()

    if (profile?.role !== 'admin') {
      return NextResponse.redirect(new URL('/predictions', req.url))
    }
  }

  // For protected participant routes, check approval
  if (session && PROTECTED.some(r => path.startsWith(r)) && path !== '/pending') {
    const { data: profile } = await supabase
      .from('profiles')
      .select('status, role')
      .eq('id', session.user.id)
      .single()

    if (profile?.role !== 'admin' && profile?.status === 'pending') {
      return NextResponse.redirect(new URL('/pending', req.url))
    }

    if (profile?.role !== 'admin' && profile?.status === 'rejected') {
      return NextResponse.redirect(new URL('/auth/login?reason=rejected', req.url))
    }
  }

  return res
}

export const config = {
  matcher: [
    '/predictions/:path*',
    '/ranking/:path*',
    '/profile/:path*',
    '/pending/:path*',
    '/admin/:path*',
    '/auth/:path*',
  ],
}
