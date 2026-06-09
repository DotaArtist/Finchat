import { ChatStyle, CHAT_STYLES } from '@/types'

interface StyleSwitcherProps {
  currentStyle: ChatStyle
  onStyleChange: (style: ChatStyle) => void
}

export function StyleSwitcher({ currentStyle, onStyleChange }: StyleSwitcherProps) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-lg border bg-card">
      <span className="text-sm font-medium">聊天风格:</span>
      <div className="flex gap-2">
        {(Object.keys(CHAT_STYLES) as ChatStyle[]).map((style) => (
          <button
            key={style}
            onClick={() => onStyleChange(style)}
            className={`
              px-4 py-2 rounded-md text-sm font-medium transition-all
              ${currentStyle === style
                ? 'text-white shadow-md'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }
            `}
            style={currentStyle === style ? {
              backgroundColor: CHAT_STYLES[style].colors.primary
            } : undefined}
          >
            {CHAT_STYLES[style].name}
          </button>
        ))}
      </div>
    </div>
  )
}