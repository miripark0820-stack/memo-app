import { createClient, SupabaseClient } from '@supabase/supabase-js'

// 서버 액션 전용 Supabase 클라이언트 (키는 서버 환경변수에서만 읽음)
export function createSupabaseClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error('SUPABASE_URL / SUPABASE_ANON_KEY가 설정되지 않았습니다.')
  }
  return createClient(url, key, { auth: { persistSession: false } })
}
