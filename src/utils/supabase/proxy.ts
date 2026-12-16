import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/login', '/auth']

const isPublicPath = (pathname: string) =>
  PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(`${p}/`))

// 요청마다 세션 토큰을 갱신하고, 미로그인 접근을 차단한다.
export async function updateSession(request: NextRequest) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error('SUPABASE_URL / SUPABASE_ANON_KEY가 설정되지 않았습니다.')
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: cookiesToSet => {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        )
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
      },
    },
  })

  // getClaims와 사이에 다른 코드를 넣지 말 것 (세션 갱신이 어긋날 수 있음)
  const { data } = await supabase.auth.getClaims()
  const isLoggedIn = Boolean(data?.claims?.sub)
  const { pathname } = request.nextUrl

  // 리다이렉트 응답에도 갱신된 세션 쿠키를 그대로 실어 보낸다
  const redirectTo = (path: string) => {
    const target = request.nextUrl.clone()
    target.pathname = path
    target.search = ''
    const redirect = NextResponse.redirect(target)
    response.cookies.getAll().forEach(c => redirect.cookies.set(c))
    return redirect
  }

  if (!isLoggedIn && !isPublicPath(pathname)) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: '로그인이 필요합니다.' },
        { status: 401 }
      )
    }
    return redirectTo('/login')
  }

  if (isLoggedIn && pathname === '/login') {
    return redirectTo('/')
  }

  return response
}
