import { GraphState } from './types'

// 链接检测正则
const URL_PATTERN = /(https?:\/\/[^\s]+)/g

/**
 * 检测消息中的链接
 */
export async function detectLinksNode(state: GraphState): Promise<Partial<GraphState>> {
  const { input } = state
  const matches = input.match(URL_PATTERN)
  const links = matches ? [...new Set(matches)] : [] // 去重

  console.log('🔗 检测到链接:', links)

  return {
    links,
    currentNode: links.length > 0 ? 'fetch_content' : 'generate_response',
  }
}

/**
 * 检测是否包含链接的辅助函数
 */
export function hasLinks(text: string): boolean {
  return URL_PATTERN.test(text)
}

/**
 * 提取所有链接
 */
export function extractLinks(text: string): string[] {
  const matches = text.match(URL_PATTERN)
  return matches ? [...new Set(matches)] : []
}