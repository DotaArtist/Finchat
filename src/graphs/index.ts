// 图编排入口
export { LinkAwareGraph, processLinkAwareMessage } from './link-aware-graph'

// 节点导出（用于自定义扩展）
export { detectLinksNode, hasLinks, extractLinks } from './nodes/detect-link'
export { fetchContentNode, buildLinkContextPrompt } from './nodes/fetch-content'
export { generateResponseNode } from './nodes/generate-response'

// 类型
export type { GraphState, NodeType } from './nodes/types'
export type { GenerateResponseOptions } from './nodes/generate-response'