import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSessionCookies } from '@/lib/auth/verifyAdminTokens';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname === '/login' ||
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt'
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get('admin_access_token')?.value;
  const refreshToken = request.cookies.get('admin_refresh_token')?.value;

  const session = await verifyAdminSessionCookies(accessToken, refreshToken);
  if (!session) {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('admin_access_token');
    response.cookies.delete('admin_refresh_token');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|login).*)'],
};
