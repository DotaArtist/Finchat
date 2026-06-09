import { GraphState } from './types'

export interface FetchResult {
  url: string
  content: string
  title?: string
  error?: string
}

/**
 * 获取网页内容
 * 注意：由于 CORS 限制，前端直接获取可能失败，需要后端代理
 */
export async function fetchContentNode(state: GraphState): Promise<Partial<GraphState>> {
  const { links } = state
  const linkContents: GraphState['linkContents'] = []

  for (const url of links) {
    try {
      console.log('📥 获取内容:', url)
      const result = await fetchWebContent(url)

      if (result.error) {
        console.warn('⚠️ 获取失败:', url, result.error)
        linkContents.push({
          url,
          content: '',
          title: '获取失败',
        })
      } else {
        linkContents.push({
          url,
          content: result.content,
          title: result.title,
        })
      }
    } catch (error) {
      console.error('❌ 获取出错:', url, error)
      linkContents.push({
        url,
        content: '',
        title: '获取出错',
      })
    }
  }

  return {
    linkContents,
    currentNode: 'generate_response',
  }
}

/**
 * 获取网页内容的实现
 * 方法1: 使用后端代理（推荐）
 * 方法2: 使用第三方服务（如 CORS Anywhere，不推荐用于生产）
 */
async function fetchWebContent(url: string): Promise<FetchResult> {
  // 方案1: 调用后端 API
  try {
    const response = await fetch('/api/fetch-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    return {
      url,
      content: data.content || '',
      title: data.title,
    }
  } catch (error) {
    // 方案2: 使用第三方 CORS 代理（开发测试用）
    try {
      const corsProxy = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`
      const response = await fetch(corsProxy)
      const data = await response.json()

      if (data.status?.http_code >= 400) {
        throw new Error(`HTTP ${data.status?.http_code}`)
      }

      // 简单提取标题
      const titleMatch = data.contents?.match(/<title>(.*?)<\/title>/i)
      const title = titleMatch ? titleMatch[1] : ''

      // 移除 HTML 标签获取文本
      const text = data.contents?.replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 10000) || '' // 限制长度

      return {
        url,
        content: text,
        title: title || new URL(url).hostname,
      }
    } catch (proxyError) {
      return {
        url,
        content: '',
        error: proxyError instanceof Error ? proxyError.message : 'Unknown error',
      }
    }
  }
}

/**
 * 构建带链接上下文的提示词
 */
export function buildLinkContextPrompt(userMessage: string, linkContents: GraphState['linkContents']): string {
  if (linkContents.length === 0) {
    return userMessage
  }

  let context = '用户提供的链接内容如下：\n\n'

  for (const item of linkContents) {
    if (item.content) {
      context += `【${item.title || item.url}】\n`
      context += `${item.content.slice(0, 2000)}...\n\n` // 限制每个链接内容长度
    }
  }

  context += `用户问题：${userMessage}\n\n`
  context += '请基于以上链接内容回答用户问题。'

  return context
}