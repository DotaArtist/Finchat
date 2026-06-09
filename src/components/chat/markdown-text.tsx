interface MarkdownTextProps {
  children: string
}

export function MarkdownText({ children }: MarkdownTextProps) {
  // 简单的 markdown 渲染，后续可以替换为完整的 markdown 解析器
  const renderMarkdown = (text: string) => {
    if (!text) return ''

    let html = text
      // 代码块
      .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>')
      // 行内代码
      .replace(/`([^`]+)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm">$1</code>')
      // 加粗
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      // 斜体
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      // 换行
      .replace(/\n/g, '<br />')

    return html
  }

  return (
    <div
      className="prose prose-sm dark:prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: renderMarkdown(children) }}
    />
  )
}