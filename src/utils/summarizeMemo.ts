import { summarizeMemoAction } from '@/app/actions/memoActions'

export async function summarizeMemo(
  title: string,
  content: string
): Promise<string> {
  const result = await summarizeMemoAction(title, content).catch(() => null)
  if (!result) throw new Error('요약에 실패했습니다.')
  if ('error' in result) throw new Error(result.error)
  return result.summary
}
