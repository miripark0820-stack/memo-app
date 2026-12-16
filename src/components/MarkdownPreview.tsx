'use client'

import dynamic from 'next/dynamic'

// SSR 환경에서는 렌더링하지 않도록 동적 import
const Markdown = dynamic(
  () => import('@uiw/react-md-editor').then(mod => mod.default.Markdown),
  { ssr: false }
)

interface MarkdownPreviewProps {
  source: string
}

export default function MarkdownPreview({ source }: MarkdownPreviewProps) {
  return (
    <div data-color-mode="light" data-testid="markdown-preview">
      <Markdown
        source={source}
        className="!bg-transparent !text-sm"
        rehypeRewrite={node => {
          // 외부 링크는 새 탭에서 열어 앱을 벗어나지 않도록 처리
          if (node.type !== 'element' || node.tagName !== 'a') return
          const href = node.properties?.href
          if (typeof href === 'string' && /^https?:\/\//.test(href)) {
            node.properties = {
              ...node.properties,
              target: '_blank',
              rel: ['noopener', 'noreferrer'],
            }
          }
        }}
      />
    </div>
  )
}
