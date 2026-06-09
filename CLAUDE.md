# Finchat

基于 React + AG-UI + assistant-ui + LangGraph + TypeScript 的智能对话工具，支持预定义编排流程。

> **包管理器**: 本项目使用 `pnpm` 进行依赖管理。确保已安装 pnpm：`npm install -g pnpm`

## 功能特性

- **多风格切换** - 支持 Claude（橙色系）和 DeepSeek（蓝色系）两种界面风格
- **链接感知对话** - 自动检测消息中的链接，获取网页内容后基于内容回答
- **流程编排** - 使用图编排器处理复杂的对话流程
- **多模型支持** - 支持 Anthropic Claude、DeepSeek、OpenAI 等 API

## 技术栈

- **React 18** - 前端框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **Vite** - 构建工具

## 项目结构

```
finchat/
├── src/
│   ├── components/          # React 组件
│   │   ├── chat/           # 聊天相关组件
│   │   ├── style-switcher.tsx  # 风格切换组件
│   │   └── ui/             # 基础 UI 组件
│   ├── graphs/             # 流程编排定义
│   │   ├── nodes/          # 流程节点
│   │   │   ├── detect-link.ts     # 链接检测节点
│   │   │   ├── fetch-content.ts   # 内容获取节点
│   │   │   └── generate-response.ts  # 响应生成节点
│   │   └── link-aware-graph.ts  # 链接感知图
│   ├── lib/                # 工具库
│   │   ├── api.ts          # API 调用封装
│   │   └── utils.ts        # 工具函数
│   ├── types/              # TypeScript 类型定义
│   └── App.tsx             # 应用入口
├── .env.local              # 环境变量配置
└── package.json
```

## 开发指南

### 运行项目

```bash
pnpm install
pnpm dev
```

### 配置 API 密钥

复制 `.env.example` 为 `.env.local`，填入你的 API 密钥：

```bash
# DeepSeek API
VITE_DEEPSEEK_API_KEY=sk-your-api-key
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_DEEPSEEK_MODEL=deepseek-chat

# Anthropic (Claude) API
VITE_ANTHROPIC_API_KEY=sk-ant-your-api-key

# OpenAI API
VITE_OPENAI_API_KEY=sk-your-api-key
```

## 链接感知对话

当用户发送包含链接的消息时，系统会自动：

1. **检测链接** - 从消息中提取 HTTP/HTTPS 链接
2. **获取内容** - 调用代理 API 获取网页内容
3. **生成回复** - 基于链接内容回答用户问题

### 流程节点

```
用户输入 → 链接检测 → 内容获取 → 回复生成 → 用户
            ↓ 无链接    ↓ 获取失败
        直接回复      显示错误
```

### 自定义节点

在 `src/graphs/nodes/` 下创建新节点：

```typescript
export async function myCustomNode(state: GraphState): Promise<Partial<GraphState>> {
  // 处理逻辑
  return {
    // 更新的状态
  }
}
```

## API 接入

### 支持的提供商

- **Anthropic** - Claude 3.5 Sonnet 等
- **DeepSeek** - deepseek-chat
- **OpenAI** - GPT-4 等

### 添加新提供商

在 `src/lib/api.ts` 中添加新的 API 调用函数。

## 注意事项

1. 由于 CORS 限制，获取网页内容需要后端代理
2. 开发环境可使用 CORS 代理测试，生产环境需自行部署代理服务
3. API 密钥请妥善保管，不要提交到版本控制