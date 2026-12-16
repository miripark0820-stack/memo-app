import { NextResponse } from 'next/server'
import { createSupabaseClient } from '@/utils/supabase/server'

// 오픈 리다이렉트 방지: 내부 경로("/..." 이면서 "//"로 시작하지 않는 값)만 허용
const safeNextPath = (value: string | null): string =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : '/'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeNextPath(searchParams.get('next'))

  if (code) {
    try {
      const supabase = await createSupabaseClient()
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error) {
        return NextResponse.redirect(`${origin}${next}`)
      }
      console.error('로그인 코드 교환 실패:', error.code, error.message)
    } catch (error) {
      console.error('로그인 코드 교환 실패:', error)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`)
}
