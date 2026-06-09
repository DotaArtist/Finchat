// 节点类型定义
export type NodeType = 'start' | 'detect_link' | 'fetch_content' | 'generate_response' | 'end'

export interface GraphState {
  input: string
  links: string[]
  linkContents: Array<{ url: string; content: string; title?: string }>
  response: string
  currentNode: NodeType
}