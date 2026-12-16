'use client'

import { useState, useCallback, FormEvent } from 'react'
import { sendMagicLinkAction } from '@/app/actions/authActions'

interface LoginFormProps {
  initialError?: string
}

export default function LoginForm({ initialError = '' }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState(initialError)

  const handleSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      setStatus('sending')
      setError('')
      const result = await sendMagicLinkAction(email).catch(() => null)
      if (result && 'ok' in result) {
        setStatus('sent')
        return
      }
      setStatus('idle')
      setError(
        result && 'error' in result
          ? result.error
          : '로그인 메일을 보내지 못했습니다. 다시 시도해주세요.'
      )
    },
    [email]
  )

  if (status === 'sent') {
    return (
      <div role="status" className="space-y-3 text-center">
        <p className="text-lg font-semibold text-gray-100">
          메일을 확인해주세요
        </p>
        <p className="text-sm text-gray-400">
          <span className="font-medium">{email}</span>(으)로 로그인 링크를
          보냈습니다. 링크는 이 브라우저에서 열어주세요.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          다른 이메일로 다시 보내기
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-300 mb-1"
        >
          이메일
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-gray-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {status === 'sending' ? '전송 중...' : '로그인 링크 받기'}
      </button>
    </form>
  )
}
