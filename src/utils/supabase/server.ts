import { createServerClient } from '@supabase/ssr'
import { SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

// 서버 전용 Supabase 클라이언트. 로그인 세션은 쿠키에서 읽고 갱신한다.
export async function createSupabaseClient(): Promise<SupabaseClient> {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error('SUPABASE_URL / SUPABASE_ANON_KEY가 설정되지 않았습니다.')
  }

  const cookieStore = await cookies()
  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: cookiesToSet => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // Server Component에서 호출된 경우 쿠키를 쓸 수 없음. proxy가 세션을 갱신하므로 무시
        }
      },
    },
  })
}

export interface AuthedContext {
  supabase: SupabaseClient
  userId: string
  email: string
}

// 로그인한 사용자만 반환 (JWT 서명을 검증하는 getClaims 사용). 미로그인은 null
export async function getAuthedContext(): Promise<AuthedContext | null> {
  const supabase = await createSupabaseClient()
  const { data, error } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (error || !claims?.sub) return null
  return {
    supabase,
    userId: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : '',
  }
}
