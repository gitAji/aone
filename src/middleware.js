import { NextResponse } from 'next/server';
import { verifyAdminSession, ADMIN_COOKIE_NAME } from '@/lib/adminAuth';

export const config = {
  // Runs on every page request except static assets/_next/api, so the
  // geo cookie below is available before LanguageContext needs it on
  // first paint, on every route a visitor might land on first --
  // plus the existing /admin/* auth check.
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};

// Whichever edge/CDN layer the request passes through may forward the
// visitor's country as a header -- check the common ones in order.
// Cloudflare (cf-ipcountry) is the one actually in front of this site
// per its footer badge; the others are included so this keeps working
// if that ever changes.
const GEO_COUNTRY_HEADERS = ['cf-ipcountry', 'x-vercel-ip-country', 'x-country', 'x-nf-country'];

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }

    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const session = await verifyAdminSession(token);

    if (!session) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  const response = NextResponse.next();

  if (!request.cookies.get('geo-country')) {
    for (const header of GEO_COUNTRY_HEADERS) {
      const value = request.headers.get(header);
      if (value && value !== 'XX') {
        response.cookies.set('geo-country', value.toUpperCase(), {
          maxAge: 60 * 60 * 24,
          path: '/',
        });
        break;
      }
    }
  }

  return response;
}
