# 智能旅游规划系统

AI 驱动的旅游行程规划工具，通过自然语言对话生成视觉化时间线行程。

## 功能特性

- **AI 对话规划** — 用自然语言描述旅行需求，LLM 自动生成或修改行程计划
- **可视化时间线** — 水平日列布局，卡片按时间精确定位，支持跨天行程
- **拖拽编辑** — 拖拽卡片调整时间/日期，拖拽边缘调整时长，吸附 30 分钟网格
- **完整卡片编辑** — 分类、时间、地点、花费、描述、备注，侧边栏表单编辑
- **行程管理** — 多行程切换、新建、删除，localStorage 本地持久化 + 服务端同步
- **撤销/重做** — 50 级历史记录，Ctrl+Z / Ctrl+Y
- **用户认证** — 邮箱注册/登录，JWT 会话，中间件路由保护

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | Next.js 16 (App Router) + React 19 + TypeScript 5 |
| 样式 | Tailwind CSS v4 + shadcn/ui |
| 状态管理 | Zustand 5 |
| 拖拽 | @dnd-kit/core |
| 数据库 | SQLite + Prisma 7 + libsql |
| 认证 | NextAuth.js v5 (Credentials + JWT) |
| AI | LangChain / LangGraph + Vercel AI SDK + DeepSeek |
| 测试 | Vitest + Testing Library |

## 项目结构

```
src/
├── app/                      # Next.js App Router 页面 & API
│   ├── page.tsx              # 主页面
│   ├── layout.tsx            # 根布局
│   ├── login/page.tsx        # 登录/注册页
│   └── api/
│       ├── auth/             # NextAuth 路由 & 注册接口
│       ├── chat/route.ts     # SSE 流式对话接口
│       └── trips/            # 行程 CRUD 接口
├── components/
│   ├── cards/                # TravelCard 及交互（右键菜单、Tooltip、缩放）
│   ├── chat/                 # 聊天面板（可折叠）
│   ├── layout/               # AppShell、Toolbar、TripSelector
│   ├── sidebar/              # 编辑侧边栏 & 卡片详情表单
│   └── timeline/             # 时间线视图、日列、当前时间线
└── lib/
    ├── store.ts              # Zustand 全局状态（~520 行）
    ├── types.ts              # TypeScript 类型 & 布局常量
    ├── auth.ts               # NextAuth 配置
    ├── db.ts                 # Prisma 客户端
    ├── agent/                # LangGraph Agent（意图分类 & 行程生成）
    ├── contexts/             # React Context（动态列宽）
    ├── hooks/                # 键盘快捷键 Hook
    └── utils/                # 时间计算、卡片堆叠算法 & 单元测试
```

## 快速开始

### 环境要求

- Node.js 20+
- npm 10+

### 安装

```bash
npm install
npx prisma generate
npx prisma migrate deploy
```

### 环境变量

创建 `.env.local`：

```env
AUTH_SECRET=your-auth-secret
DEEPSEEK_API_KEY=your-deepseek-api-key
DATABASE_URL=file:./dev.db
```

### 启动

```bash
npm run dev        # 开发模式 (Turbopack)
npm run build      # 生产构建
npm run start      # 生产启动
npm run test       # 运行测试
```

访问 `http://localhost:3000`，使用测试账号 `test@example.com` / `Test1234` 登录。

## 卡片分类

系统支持 6 种行程卡片分类，每种有独立配色：

| 分类 | 颜色 | 说明 |
|---|---|---|
| 交通 | 蓝 | 飞机、火车、地铁、公交等 |
| 景点 | 绿 | 观光、博物馆、公园等 |
| 餐饮 | 橙 | 餐厅、咖啡厅、小吃等 |
| 住宿 | 紫 | 酒店、民宿等 |
| 购物 | 粉 | 商场、市场、免税店等 |
| 其他 | 灰 | 其他活动 |

## 键盘快捷键

| 快捷键 | 功能 |
|---|---|
| `Ctrl + Z` | 撤销 |
| `Ctrl + Y` / `Ctrl + Shift + Z` | 重做 |
| `Ctrl + N` | 新建卡片 |
| `Ctrl + S` | 保存到服务端 |
| `Delete` / `Backspace` | 删除选中卡片 |
| `Escape` | 关闭侧边栏 / 右键菜单 / 退出编辑 |
| 双击时间线空白 | 在对应时间创建新卡片 |
| 双击卡片标题 | 内联编辑标题 |

## API 接口

| 方法 | 路由 | 说明 |
|---|---|---|
| POST | `/api/auth/register` | 用户注册 |
| GET/POST | `/api/auth/[...nextauth]` | NextAuth 认证 |
| POST | `/api/chat` | SSE 流式 AI 对话 |
| GET | `/api/trips` | 获取行程列表 |
| POST | `/api/trips` | 创建行程 |
| GET | `/api/trips/:id` | 获取行程详情 |
| PUT | `/api/trips/:id` | 更新行程（全量替换） |
| DELETE | `/api/trips/:id` | 删除行程 |
