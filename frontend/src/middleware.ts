import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function getRoleFromToken(token?: string): string | null {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payloadStr = atob(base64);
      const payload = JSON.parse(payloadStr);
      return payload.role || null;
    }
  } catch {
    return null;
  }
  return null;
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Root route '/' instant redirection
  if (pathname === '/') {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    const role = getRoleFromToken(token);
    if (role === 'SUPER_ADMIN' || role === 'ADMIN_PKL') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    } else if (role === 'STUDENT') {
      return NextResponse.redirect(new URL('/siswa/dashboard', request.url));
    } else if (role === 'TEACHER') {
      return NextResponse.redirect(new URL('/guru/dashboard', request.url));
    } else if (role === 'COMPANY_SUPERVISOR') {
      return NextResponse.redirect(new URL('/industri/dashboard', request.url));
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const protectedRoutes = ['/siswa', '/admin', '/guru', '/industri', '/profil', '/laporan'];
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  // If user is accessing protected route without a token cookie, redirect to login
  if (isProtectedRoute && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user is accessing login page with an existing valid token, redirect to role dashboard
  if (pathname === '/login' && token) {
    const role = getRoleFromToken(token);
    if (role === 'SUPER_ADMIN' || role === 'ADMIN_PKL') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    } else if (role === 'STUDENT') {
      return NextResponse.redirect(new URL('/siswa/dashboard', request.url));
    } else if (role === 'TEACHER') {
      return NextResponse.redirect(new URL('/guru/dashboard', request.url));
    } else if (role === 'COMPANY_SUPERVISOR') {
      return NextResponse.redirect(new URL('/industri/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/siswa/:path*', '/admin/:path*', '/guru/:path*', '/industri/:path*', '/profil/:path*', '/laporan/:path*', '/login'],
};

