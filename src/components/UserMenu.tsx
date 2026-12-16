'use client'

import { useEffect, useState } from 'react'
import {
  getCurrentUserEmailAction,
  signOutAction,
} from '@/app/actions/authActions'

export default function UserMenu() {
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    getCurrentUserEmailAction()
      .then(value => {
        if (!cancelled) setEmail(value)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="flex items-center space-x-3">
      {email && <span className="text-sm text-gray-400">{email}</span>}
      <form action={signOutAction}>
        <button
          type="submit"
          className="px-3 py-2 text-sm font-medium text-gray-300 border border-gray-600 rounded-lg hover:bg-gray-800 transition-colors"
        >
          로그아웃
        </button>
      </form>
    </div>
  )
}
