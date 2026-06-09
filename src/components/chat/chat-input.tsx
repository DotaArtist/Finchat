import { useState } from 'react'
import { Send } from 'lucide-react'
import { ChatStyle, type Message } from '@/types'
import { Button } from '../ui/button'

interface ChatInputProps {
  style: ChatStyle
  onSendMessage: (message: Message) => void
}

export function ChatInput({ style: _style, onSendMessage }: ChatInputProps) {
  const [input, setInput] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    onSendMessage({
      id: Date.now().toString(),
      role: 'user',
      content: input,
    })
    setInput('')
  }

  return (
    <div className="border-t bg-card p-4">
      <form onSubmit={handleSubmit} className="flex gap-2 items-end">
        <div className="flex-1">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入消息..."
            rows={1}
            className="w-full px-4 py-3 rounded-lg border border-input bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
            style={{ resize: 'none', minHeight: '48px', maxHeight: '200px' }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
          />
        </div>
        <Button type="submit" disabled={!input.trim()} size="icon" className="h-[48px] w-[48px]">
          <Send className="w-4 h-4" />
        </Button>
      </form>
      <div className="text-xs text-muted-foreground text-center mt-2">
        按 Enter 发送，Shift + Enter 换行
      </div>
    </div>
  )
}