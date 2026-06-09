import { useState } from 'react'
import { ChatStyle } from './types'
import { ChatContainer } from './components/chat/chat-container'
import { DebugPanel, useDebugLogs } from './components/debug-panel'
import './index.css'

function App() {
  const [style, setStyle] = useState<ChatStyle>('deepseek')
  const { logs, addLog, clearLogs } = useDebugLogs()

  return (
    <div className="h-screen flex overflow-hidden">
      {/* 左侧聊天区域 */}
      <div className="flex-1 flex flex-col">
        <ChatContainer
          style={style}
          onStyleChange={setStyle}
          onDebugLog={addLog}
        />
      </div>

      {/* 右侧调试面板 */}
      <div className="w-96 flex-shrink-0">
        <DebugPanel logs={logs} onClear={clearLogs} />
      </div>
    </div>
  )
}

export default App