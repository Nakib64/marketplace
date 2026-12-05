import { NextRequest, NextResponse } from 'next/server';
import { verifyCustomerSessionCookies } from '@/lib/auth/verifySessionTokens';

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname !== '/dashboard' && !pathname.startsWith('/dashboard/')) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get('access_token')?.value;
  const refreshToken = request.cookies.get('refresh_token')?.value;

  const session = await verifyCustomerSessionCookies(accessToken, refreshToken);
  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', `${pathname}${search}`);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete('access_token');
    response.cookies.delete('refresh_token');
    return response;
  }

  // Enforce buyer scheme boundary on corporate billing settings
  if (
    pathname === '/dashboard/settings/billing' &&
    session.role !== 'CLIENT' &&
    session.accountType === 'SUPPLIER'
  ) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-meridian-user-id', session.userId);
  requestHeaders.set('x-meridian-account-type', session.accountType);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ['/dashboard', '/dashboard/:path*'],
};
