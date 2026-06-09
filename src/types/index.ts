export type ChatStyle = 'claude' | 'deepseek'
export type APIProvider = 'anthropic' | 'deepseek' | 'openai'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export interface ChatStyleConfig {
  name: string
  description: string
  colors: {
    primary: string
    secondary: string
    accent: string
  }
  provider: APIProvider
  model?: string
}

export const CHAT_STYLES: Record<ChatStyle, ChatStyleConfig> = {
  claude: {
    name: 'Claude',
    description: 'Claude 风格 - 温暖、专业的设计',
    colors: {
      primary: '#D97706',
      secondary: '#FEF3C7',
      accent: '#F59E0B',
    },
    provider: 'anthropic',
    model: 'claude-3-5-sonnet-20241022',
  },
  deepseek: {
    name: 'DeepSeek',
    description: 'DeepSeek 风格 - 现代科技感设计',
    colors: {
      primary: '#4F46E5',
      secondary: '#EEF2FF',
      accent: '#6366F1',
    },
    provider: 'deepseek',
    model: 'deepseek-chat',
  },
}

export const STYLE_TO_PROVIDER: Record<ChatStyle, APIProvider> = {
  claude: 'anthropic',
  deepseek: 'deepseek',
}

export const API_KEY_ENV_VARS: Record<APIProvider, string> = {
  anthropic: 'VITE_ANTHROPIC_API_KEY',
  deepseek: 'VITE_DEEPSEEK_API_KEY',
  openai: 'VITE_OPENAI_API_KEY',
}

export const API_BASE_URL_ENV_VARS: Record<APIProvider, string> = {
  anthropic: 'VITE_ANTHROPIC_BASE_URL',
  deepseek: 'VITE_DEEPSEEK_BASE_URL',
  openai: 'VITE_OPENAI_BASE_URL',
}

export const API_MODEL_ENV_VARS: Record<APIProvider, string> = {
  anthropic: 'VITE_ANTHROPIC_MODEL',
  deepseek: 'VITE_DEEPSEEK_MODEL',
  openai: 'VITE_OPENAI_MODEL',
}