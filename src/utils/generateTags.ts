// 대소문자·공백·# 차이를 무시하고 비교하기 위한 정규화
export function normalizeTag(tag: string): string {
  return tag.replace(/^#+/, '').replace(/\s+/g, '').toLowerCase()
}

export async function generateTags(
  title: string,
  content: string,
  existingTags: string[] = []
): Promise<string[]> {
  const res = await fetch('/api/tags', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content, existingTags }),
  })

  const data: { tags?: string[]; error?: string } = await res
    .json()
    .catch(() => ({}))

  if (!res.ok || !data.tags) {
    throw new Error(data.error ?? '태그 생성에 실패했습니다.')
  }
  return data.tags
}
