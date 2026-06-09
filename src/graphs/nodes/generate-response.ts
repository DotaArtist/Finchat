import { GraphState } from './types'
import { buildLinkContextPrompt } from './fetch-content'

export interface GenerateResponseOptions {
  provider: 'anthropic' | 'deepseek' | 'openai'
  apiKey: string
  baseURL?: string
  model?: string
}

/**
 * 生成回复节点
 */
export async function generateResponseNode(
  state: GraphState,
  options: GenerateResponseOptions
): Promise<Partial<GraphState>> {
  const { input, linkContents } = state

  // 构建提示词
  const prompt = buildLinkContextPrompt(input, linkContents)

  console.log('🤖 生成回复...')

  try {
    const response = await callLLM(prompt, options)

    return {
      response: response,
      currentNode: 'end',
    }
  } catch (error) {
    console.error('❌ LLM 调用失败:', error)
    return {
      response: `抱歉，生成回复时出错：${error instanceof Error ? error.message : '未知错误'}`,
      currentNode: 'end',
    }
  }
}

/**
 * 调用 LLM API
 */
async function callLLM(prompt: string, options: GenerateResponseOptions): Promise<string> {
  const { provider, apiKey, baseURL, model } = options

  switch (provider) {
    case 'anthropic':
      return callAnthropic(prompt, apiKey, model)
    case 'deepseek':
      return callDeepSeek(prompt, apiKey, baseURL, model)
    case 'openai':
      return callOpenAI(prompt, apiKey, baseURL, model)
    default:
      throw new Error(`Unsupported provider: ${provider}`)
  }
}

async function callAnthropic(
  prompt: string,
  apiKey: string,
  model = 'claude-3-5-sonnet-20241022'
): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Anthropic API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  return data.content[0]?.text || ''
}

async function callDeepSeek(
  prompt: string,
  apiKey: string,
  baseURL = 'https://api.deepseek.com',
  model = 'deepseek-chat'
): Promise<string> {
  const response = await fetch(`${baseURL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 4096,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`DeepSeek API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  return data.choices[0]?.message?.content || ''
}

async function callOpenAI(
  prompt: string,
  apiKey: string,
  baseURL = 'https://api.openai.com/v1',
  model = 'gpt-4'
): Promise<string> {
  const response = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 4096,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenAI API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  return data.choices[0]?.message?.content || ''
}