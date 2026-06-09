import { ChatStyle, CHAT_STYLES, type Message } from '@/types'
import { User, Bot, Link2, Loader2 } from 'lucide-react'
import { MarkdownText } from './markdown-text'

interface TempMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  isProcessing?: boolean
  links?: string[]
}

interface MessageListProps {
  style: ChatStyle
  messages?: Message[]
  tempMessage?: TempMessage | null
}

export function MessageList({ style, messages = [], tempMessage }: MessageListProps) {
  const styleConfig = CHAT_STYLES[style]

  const allMessages = [...messages]
  if (tempMessage) {
    allMessages.push(tempMessage as any)
  }

  if (allMessages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4 opacity-80"
          style={{ backgroundColor: styleConfig.colors.primary }}
        >
          {style === 'claude' ? 'C' : 'D'}
        </div>
        <h2 className="text-xl font-semibold mb-2">开始对话</h2>
        <p className="text-muted-foreground max-w-md">
          {style === 'claude'
            ? '我是 Claude，有什么可以帮助你的吗？'
            : '我是 DeepSeek，有什么可以帮助你的吗？'}
        </p>
        <p className="text-sm text-muted-foreground mt-4">
          💡 支持自动获取链接内容，发送包含链接的消息即可
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {allMessages.map((msg) => {
        const isTemp = msg.id === 'temp'
        const isUser = msg.role === 'user'

        return (
          <div
            key={msg.id}
            className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
          >
            {isUser === false && (
              <div
                className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: styleConfig.colors.primary }}
              >
                {isTemp ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                isUser
                  ? 'text-white'
                  : isTemp
                  ? 'bg-muted/50 border border-dashed border-muted-foreground/30'
                  : 'bg-muted'
              }`}
              style={
                isUser
                  ? { backgroundColor: styleConfig.colors.primary }
                  : undefined
              }
            >
              <div className="text-sm whitespace-pre-wrap break-words">
                {isUser ? (
                  msg.content
                ) : (
                  <MarkdownText>{msg.content}</MarkdownText>
                )}
              </div>

              {/* 显示检测到的链接 */}
              {isTemp && (msg as TempMessage).links && (msg as TempMessage).links!.length > 0 && (
                <div className="mt-3 pt-3 border-t border-dashed border-muted-foreground/30">
                  <div className="text-xs font-medium flex items-center gap-2 mb-2">
                    <Link2 className="w-3 h-3" />
                    检测到的链接:
                  </div>
                  {(msg as TempMessage).links!.map((link) => (
                    <div
                      key={link}
                      className="text-xs text-muted-foreground truncate hover:text-foreground cursor-pointer"
                      onClick={() => window.open(link, '_blank')}
                    >
                      🔗 {link}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {isUser && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-secondary text-secondary-foreground">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}