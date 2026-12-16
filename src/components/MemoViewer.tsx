'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'
import { formatDate, getCategoryColor } from '@/utils/memoFormat'
import { summarizeMemo } from '@/utils/summarizeMemo'
import MarkdownPreview from './MarkdownPreview'

interface MemoViewerProps {
  memo: Memo | null
  onClose: () => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => void
}

export default function MemoViewer({
  memo,
  onClose,
  onEdit,
  onDelete,
}: MemoViewerProps) {
  const isOpen = memo !== null
  const memoId = memo?.id
  const [summary, setSummary] = useState('')
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [summaryError, setSummaryError] = useState('')
  const currentIdRef = useRef<string | undefined>(memoId)

  // 다른 메모를 열면 요약 상태 초기화
  useEffect(() => {
    currentIdRef.current = memoId
    setSummary('')
    setSummaryError('')
    setSummaryLoading(false)
  }, [memoId])

  const handleSummarize = useCallback(async () => {
    if (!memo) return
    const requestedId = memo.id
    setSummaryLoading(true)
    setSummaryError('')
    setSummary('')
    try {
      const result = await summarizeMemo(memo.title, memo.content)
      // 요청 중 다른 메모로 바뀐 경우 결과 무시
      if (requestedId === currentIdRef.current) setSummary(result)
    } catch (error) {
      if (requestedId === currentIdRef.current) {
        setSummaryError(
          error instanceof Error ? error.message : '요약에 실패했습니다.'
        )
      }
    } finally {
      if (requestedId === currentIdRef.current) setSummaryLoading(false)
    }
  }, [memo])

  // ESC 키로 닫기
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!memo) return null

  const handleDelete = () => {
    if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      onDelete(memo.id)
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
      data-testid="memo-viewer-backdrop"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="memo-viewer-title"
        className="bg-gray-900 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
        data-testid="memo-viewer"
      >
        <div className="p-6">
          {/* 헤더 */}
          <div className="flex justify-between items-start gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <h2
                id="memo-viewer-title"
                className="text-xl font-semibold text-gray-100 mb-2 break-words"
              >
                {memo.title}
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(memo.category)}`}
                >
                  {MEMO_CATEGORIES[
                    memo.category as keyof typeof MEMO_CATEGORIES
                  ] || memo.category}
                </span>
                <span className="text-xs text-gray-400">
                  수정 {formatDate(memo.updatedAt)}
                </span>
                <span className="text-xs text-gray-400">
                  작성 {formatDate(memo.createdAt)}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="닫기"
              data-testid="memo-viewer-close-btn"
              className="p-2 text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* AI 요약 */}
          <div className="mb-4">
            <button
              type="button"
              onClick={handleSummarize}
              disabled={summaryLoading}
              data-testid="memo-viewer-summarize-btn"
              className="px-3 py-1.5 text-sm border border-purple-700 text-purple-300 hover:bg-purple-950/40 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
            >
              {summaryLoading ? '요약 중...' : 'AI 요약'}
            </button>
            {summary && (
              <div
                data-testid="memo-viewer-summary"
                className="mt-3 p-3 bg-purple-950/40 border border-purple-800 rounded-lg text-sm text-gray-200 whitespace-pre-wrap break-words"
              >
                {summary}
              </div>
            )}
            {summaryError && (
              <p
                role="alert"
                data-testid="memo-viewer-summary-error"
                className="mt-3 text-sm text-red-400"
              >
                {summaryError}
              </p>
            )}
          </div>

          {/* 내용 */}
          <div className="mb-6 break-words">
            <MarkdownPreview source={memo.content} />
          </div>

          {/* 태그 */}
          {memo.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-6">
              {memo.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-gray-800 text-gray-400 text-xs rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* 액션 버튼 */}
          <div className="flex gap-3">
            <button
              onClick={handleDelete}
              data-testid="memo-viewer-delete-btn"
              className="flex-1 px-4 py-2 border border-red-800 text-red-400 hover:bg-red-950/40 rounded-lg transition-colors"
            >
              삭제
            </button>
            <button
              onClick={() => onEdit(memo)}
              data-testid="memo-viewer-edit-btn"
              className="flex-1 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
            >
              편집
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
