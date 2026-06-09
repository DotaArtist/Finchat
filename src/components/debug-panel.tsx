import { useState } from 'react'
import { ChevronRight, ChevronDown, FileText, MessageSquare, Bot, AlertCircle } from 'lucide-react'

export interface DebugLog {
  id: string
  timestamp: Date
  type: 'info' | 'success' | 'error' | 'processing'
  stage: string
  message: string
  details?: any
}

interface DebugPanelProps {
  logs: DebugLog[]
  onClear: () => void
}

export function DebugPanel({ logs, onClear }: DebugPanelProps) {
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set())

  const toggleExpand = (id: string) => {
    setExpandedLogs((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const getIcon = (type: DebugLog['type']) => {
    switch (type) {
      case 'processing':
        return <Bot className="w-4 h-4 animate-pulse text-blue-500" />
      case 'success':
        return <FileText className="w-4 h-4 text-green-500" />
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />
      default:
        return <MessageSquare className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getTypeColor = (type: DebugLog['type']) => {
    switch (type) {
      case 'processing':
        return 'text-blue-600'
      case 'success':
        return 'text-green-600'
      case 'error':
        return 'text-red-600'
      default:
        return 'text-muted-foreground'
    }
  }

  return (
    <div className="h-full flex flex-col bg-muted/30 border-l">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-card">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm">工作过程</h3>
          <span className="text-xs text-muted-foreground">({logs.length})</span>
        </div>
        <button
          onClick={onClear}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          清空
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {logs.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground py-8">
            暂无工作记录
          </div>
        ) : (
          logs.map((log) => {
            const isExpanded = expandedLogs.has(log.id)
            const hasDetails = log.details !== undefined

            return (
              <div
                key={log.id}
                className="bg-card rounded-lg border border-border overflow-hidden"
              >
                <div
                  className="flex items-start gap-2 p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => hasDetails && toggleExpand(log.id)}
                >
                  {getIcon(log.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        {log.stage}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {log.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <p className={'text-sm mt-1 ' + getTypeColor(log.type)}>
                      {log.message}
                    </p>
                  </div>
                  {hasDetails && (
                    isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    )
                  )}
                </div>

                {isExpanded && hasDetails && (
                  <div className="px-3 pb-3 pt-0 border-t border-dashed">
                    <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                      {typeof log.details === 'string'
                        ? log.details
                        : JSON.stringify(log.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export function useDebugLogs() {
  const [logs, setLogs] = useState<DebugLog[]>([])

  const addLog = (log: Omit<DebugLog, 'id' | 'timestamp'>) => {
    const newLog: DebugLog = {
      ...log,
      id: Date.now().toString() + Math.random(),
      timestamp: new Date(),
    }
    setLogs((prev) => [...prev, newLog])
  }

  const updateLog = (id: string, updates: Partial<DebugLog>) => {
    setLogs((prev) =>
      prev.map((log) => (log.id === id ? { ...log, ...updates } : log))
    )
  }

  const clearLogs = () => setLogs([])

  return { logs, addLog, updateLog, clearLogs }
}