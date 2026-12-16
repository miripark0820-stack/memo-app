import type { Metadata } from 'next'
import LoginForm from '@/components/LoginForm'

export const metadata: Metadata = {
  title: '로그인 - 메모 앱',
}

const ERROR_MESSAGES: Record<string, string> = {
  auth: '로그인 링크가 만료되었거나 올바르지 않습니다. 다시 시도해주세요.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const initialError = error
    ? (ERROR_MESSAGES[error] ?? ERROR_MESSAGES.auth)
    : ''

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-sm">
        <h1 className="mb-1 text-2xl font-bold text-gray-100">📝 메모 앱</h1>
        <p className="mb-6 text-sm text-gray-400">
          이메일로 로그인 링크를 보내드립니다. 비밀번호는 필요 없습니다.
        </p>
        <LoginForm initialError={initialError} />
      </div>
    </div>
  )
}
