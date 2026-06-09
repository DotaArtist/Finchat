import { GraphState } from './nodes/types'
import { detectLinksNode } from './nodes/detect-link'
import { fetchContentNode } from './nodes/fetch-content'
import { generateResponseNode, GenerateResponseOptions } from './nodes/generate-response'

export interface GraphCallbacks {
  onLog?: (log: { type: 'info' | 'success' | 'error' | 'processing'; stage: string; message: string; details?: any }) => void
}

/**
 * 链接感知对话图
 * 处理包含链接的对话请求
 */
export class LinkAwareGraph {
  private state: GraphState
  private llmOptions: GenerateResponseOptions
  private callbacks?: GraphCallbacks

  constructor(llmOptions: GenerateResponseOptions, callbacks?: GraphCallbacks) {
    this.llmOptions = llmOptions
    this.callbacks = callbacks
    this.state = {
      input: '',
      links: [],
      linkContents: [],
      response: '',
      currentNode: 'start',
    }
  }

  /**
   * 执行图流程
   */
  async execute(input: string): Promise<string> {
    // 重置状态
    this.state = {
      input,
      links: [],
      linkContents: [],
      response: '',
      currentNode: 'start',
    }

    // 执行流程
    await this.run()

    return this.state.response
  }

  /**
   * 运行图
   */
  private async run(): Promise<void> {
    while (this.state.currentNode !== 'end') {
      const nodeName = this.state.currentNode
      this.log('processing', '流程执行', `执行节点: ${nodeName}`, { node: nodeName })

      try {
        switch (this.state.currentNode) {
          case 'start':
          case 'detect_link':
            const linkResult = await detectLinksNode(this.state)
            this.state = { ...this.state, ...linkResult }
            if (linkResult.links && linkResult.links.length > 0) {
              this.log('info', '链接检测', `发现 ${linkResult.links.length} 个链接`, { links: linkResult.links })
            }
            break

          case 'fetch_content':
            this.log('processing', '获取内容', `正在获取 ${this.state.links.length} 个链接的内容...`)
            const fetchResult = await fetchContentNode(this.state)
            this.state = { ...this.state, ...fetchResult }

            // 记录获取结果
            const linkContents = fetchResult.linkContents || []
            const successCount = linkContents.filter(c => c.content).length || 0
            const failCount = linkContents.length - successCount
            this.log('success', '获取完成', `成功 ${successCount} 个，失败 ${failCount} 个`, {
              results: linkContents.map(c => ({
                url: c.url,
                title: c.title,
                hasContent: !!c.content,
                contentLength: c.content?.length || 0,
              }))
            })
            break

          case 'generate_response':
            this.log('processing', '生成回复', '正在调用 LLM...')
            const responseResult = await generateResponseNode(this.state, this.llmOptions)
            this.state = { ...this.state, ...responseResult }
            break

          default:
            this.state.currentNode = 'end'
            break
        }
      } catch (error) {
        this.log('error', '执行错误', error instanceof Error ? error.message : '未知错误', { error })
        this.state.currentNode = 'end'
        this.state.response = `处理过程中出现错误: ${error instanceof Error ? error.message : '未知错误'}`
      }
    }
  }

  /**
   * 获取当前状态（用于调试）
   */
  getState(): GraphState {
    return { ...this.state }
  }

  /**
   * 记录日志
   */
  private log(type: 'info' | 'success' | 'error' | 'processing', stage: string, message: string, details?: any) {
    this.callbacks?.onLog?.({ type, stage, message, details })
  }
}

/**
 * 简化版：直接处理消息（用于快速集成）
 */
export async function processLinkAwareMessage(
  input: string,
  llmOptions: GenerateResponseOptions,
  callbacks?: GraphCallbacks
): Promise<string> {
  const graph = new LinkAwareGraph(llmOptions, callbacks)
  return await graph.execute(input)
}