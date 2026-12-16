'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createSupabaseClient, getAuthedContext } from '@/utils/supabase/server'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// 프로덕션에서는 throw된 메시지가 가려지므로 결과 객체로 반환
export async function sendMagicLinkAction(
  email: string
): Promise<{ ok: true } | { error: string }> {
  const trimmed = email.trim()
  if (!EMAIL_PATTERN.test(trimmed)) {
    return { error: '올바른 이메일 주소를 입력해주세요.' }
  }

  const h = await headers()
  const origin =
    h.get('origin') ??
    `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`

  try {
    const supabase = await createSupabaseClient()
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        shouldCreateUser: true,
      },
    })
    if (error) {
      console.error('매직링크 전송 실패:', error.code, error.message)
      if (error.code === 'over_email_send_rate_limit') {
        return {
          error: '메일 전송 한도를 초과했습니다. 잠시 후 다시 시도해주세요.',
        }
      }
      return { error: '로그인 메일을 보내지 못했습니다. 다시 시도해주세요.' }
    }
    return { ok: true }
  } catch (error) {
    console.error('매직링크 전송 실패:', error)
    return { error: '로그인 메일을 보내지 못했습니다. 다시 시도해주세요.' }
  }
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function getCurrentUserEmailAction(): Promise<string | null> {
  const ctx = await getAuthedContext()
  return ctx ? ctx.email : null
}
