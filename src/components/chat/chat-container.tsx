import { useState, useCallback, useRef } from 'react'
import { ChatStyle, CHAT_STYLES, API_KEY_ENV_VARS, API_BASE_URL_ENV_VARS, API_MODEL_ENV_VARS, Message } from '@/types'
import { StyleSwitcher } from '../style-switcher'
import { MessageList } from './message-list'
import { ChatInput } from './chat-input'
import { processLinkAwareMessage } from '@/graphs/link-aware-graph'
import type { DebugLog } from '../debug-panel'

interface ChatContainerProps {
  style: ChatStyle
  onStyleChange: (style: ChatStyle) => void
  onDebugLog?: (log: Omit<DebugLog, 'id' | 'timestamp'>) => void
}

// 临时消息类型，用于显示处理进度
interface TempMessage extends Message {
  isProcessing?: boolean
  links?: string[]
}

export function ChatContainer({ style, onStyleChange, onDebugLog }: ChatContainerProps) {
  const styleConfig = CHAT_STYLES[style]
  const [messages, setMessages] = useState<Message[]>([])
  const [tempMessage, setTempMessage] = useState<TempMessage | null>(null)
  const [error, setError] = useState<string | null>(null)
  const messagesRef = useRef<Message[]>([])

  // 添加调试日志
  const log = useCallback((log: Omit<DebugLog, 'id' | 'timestamp'>) => {
    onDebugLog?.(log)
  }, [onDebugLog])

  // 获取环境变量
  const getEnvValue = useCallback((key: string): string | null => {
    return import.meta.env[key] || null
  }, [])

  const handleSendMessage = useCallback(async (message: Message) => {
    setMessages((prev) => [...prev, message])
    messagesRef.current = [...messagesRef.current, message]
    setError(null)

    // 检测链接
    const urlPattern = /(https?:\/\/[^\s]+)/g
    const links = message.content.match(urlPattern) || []

    // 开始处理
    log({
      type: 'info',
      stage: '开始处理',
      message: '收到用户消息',
      details: { content: message.content, linkCount: links.length },
    })

    // 显示处理状态
    setTempMessage({
      id: 'temp',
      role: 'assistant',
      content: links.length > 0 ? `正在获取 ${links.length} 个链接的内容...` : '正在思考...',
      isProcessing: true,
      links: [...new Set(links)],
    })

    try {
      const apiKey = getEnvValue(API_KEY_ENV_VARS[styleConfig.provider])

      if (!apiKey) {
        throw new Error(`未配置 ${styleConfig.provider} API Key`)
      }

      // 获取可选的环境变量
      const baseURL = getEnvValue(API_BASE_URL_ENV_VARS[styleConfig.provider]) || undefined
      const model = getEnvValue(API_MODEL_ENV_VARS[styleConfig.provider]) || styleConfig.model

      log({
        type: 'info',
        stage: '配置',
        message: `使用 ${styleConfig.name} (${model})`,
        details: { provider: styleConfig.provider, model },
      })

      // 链接检测
      if (links.length > 0) {
        log({
          type: 'processing',
          stage: '链接检测',
          message: `检测到 ${links.length} 个链接`,
          details: { links },
        })
      }

      // 使用图编排处理消息
      const response = await processLinkAwareMessage(
        message.content,
        {
          provider: styleConfig.provider,
          apiKey,
          baseURL,
          model,
        },
        {
          onLog: log,
        }
      )

      log({
        type: 'success',
        stage: '完成',
        message: '生成回复成功',
        details: { responseLength: response.length },
      })

      const responseMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
      }

      setMessages((prev) => [...prev, responseMessage])
      messagesRef.current = [...messagesRef.current, responseMessage]
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误'
      setError(errorMessage)

      log({
        type: 'error',
        stage: '错误',
        message: '处理失败',
        details: { error: errorMessage },
      })

      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ 处理失败: ${errorMessage}`,
      }
      setMessages((prev) => [...prev, errorMsg])
      messagesRef.current = [...messagesRef.current, errorMsg]
    } finally {
      setTempMessage(null)
    }
  }, [styleConfig, getEnvValue, log])

  const handleClearChat = useCallback(() => {
    setMessages([])
    messagesRef.current = []
    setError(null)
    setTempMessage(null)
    log({
      type: 'info',
      stage: '清空',
      message: '对话已清空',
    })
  }, [log])

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between px-6 py-4 border-b bg-card">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold"
            style={{ backgroundColor: styleConfig.colors.primary }}
          >
            {style === 'claude' ? 'C' : 'D'}
          </div>
          <div>
            <h1 className="font-semibold">{styleConfig.name}</h1>
            <p className="text-xs text-muted-foreground">{styleConfig.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleClearChat}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            清空对话
          </button>
          <StyleSwitcher currentStyle={style} onStyleChange={onStyleChange} />
        </div>
      </header>

      {error && (
        <div className="px-4 py-2 bg-destructive/10 text-destructive text-sm border-b border-destructive/20">
          {error}
        </div>
      )}

      <MessageList style={style} messages={messages} tempMessage={tempMessage} />
      <ChatInput style={style} onSendMessage={handleSendMessage} />
    </div>
  )
}