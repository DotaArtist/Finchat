export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ChatAPIConfig {
  provider: 'anthropic' | 'deepseek' | 'openai'
  apiKey: string
  baseURL?: string
  model?: string
}

export interface ChatCompletionOptions {
  messages: ChatMessage[]
  stream?: boolean
}

export interface ChatCompletionResponse {
  content: string
  usage?: {
    inputTokens: number
    outputTokens: number
  }
}

export async function createChatCompletion(
  config: ChatAPIConfig,
  options: ChatCompletionOptions
): Promise<ChatCompletionResponse> {
  const { provider, apiKey, baseURL, model } = config

  switch (provider) {
    case 'anthropic':
      return createAnthropicCompletion(apiKey, options.messages, model)
    case 'deepseek':
      return createDeepSeekCompletion(apiKey, options.messages, baseURL, model)
    case 'openai':
      return createOpenAICompletion(apiKey, options.messages, baseURL, model)
    default:
      throw new Error(`Unsupported provider: ${provider}`)
  }
}

async function createAnthropicCompletion(
  apiKey: string,
  messages: ChatMessage[],
  model = 'claude-3-5-sonnet-20241022'
): Promise<ChatCompletionResponse> {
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
      messages: messages.filter(m => m.role !== 'system'),
      system: messages.find(m => m.role === 'system')?.content,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Anthropic API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  return {
    content: data.content[0]?.text || '',
    usage: {
      inputTokens: data.usage?.input_tokens || 0,
      outputTokens: data.usage?.output_tokens || 0,
    },
  }
}

async function createDeepSeekCompletion(
  apiKey: string,
  messages: ChatMessage[],
  baseURL = 'https://api.deepseek.com',
  model = 'deepseek-chat'
): Promise<ChatCompletionResponse> {
  const response = await fetch(`${baseURL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 4096,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`DeepSeek API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  return {
    content: data.choices[0]?.message?.content || '',
    usage: {
      inputTokens: data.usage?.prompt_tokens || 0,
      outputTokens: data.usage?.completion_tokens || 0,
    },
  }
}

async function createOpenAICompletion(
  apiKey: string,
  messages: ChatMessage[],
  baseURL = 'https://api.openai.com/v1',
  model = 'gpt-4'
): Promise<ChatCompletionResponse> {
  const response = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 4096,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenAI API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  return {
    content: data.choices[0]?.message?.content || '',
    usage: {
      inputTokens: data.usage?.prompt_tokens || 0,
      outputTokens: data.usage?.completion_tokens || 0,
    },
  }
}