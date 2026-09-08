import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  const protectedRoutes = ['/siswa', '/admin', '/guru', '/industri', '/profil', '/laporan'];
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  // If user is accessing protected route without a token cookie, redirect to login
  if (isProtectedRoute && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user is accessing login page with an existing token, allow them or redirect
  if (pathname === '/login' && token) {
    // Let client router or page handle role-based redirection cleanly if already logged in
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/siswa/:path*', '/admin/:path*', '/guru/:path*', '/industri/:path*', '/profil/:path*', '/laporan/:path*', '/login'],
};
