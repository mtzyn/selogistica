import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Verificar si la ruta es admin (excepto la página de login principal)
  if (request.nextUrl.pathname.startsWith('/admin') && request.nextUrl.pathname !== '/admin') {
    // Verificar si hay un token de autenticación en las cookies o headers
    const adminAuthenticated = request.cookies.get('admin_authenticated')?.value

    // Si no está autenticado, redirigir al login
    if (!adminAuthenticated || adminAuthenticated !== 'true') {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all admin routes except the login page itself
     */
    '/admin/((?!$).*)',
  ],
}