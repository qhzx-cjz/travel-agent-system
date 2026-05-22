# 项目进度 — 智能旅游规划系统

> 对照 [`prd.md`](./prd.md) v1.2 的 6 阶段交付计划盘点。最后更新：2026-05-22。

## 总览

| Phase | 主题 | 状态 | 完成度 |
|---|---|---|---|
| 0 | 用户认证与数据库 | 🟢 基本完成 | ~95% |
| 1 | 基础框架搭建 | 🟢 基本完成 | ~90% |
| 2 | 对话面板 | 🟢 基本完成 | ~90% |
| 3 | 时间线视图 | 🟡 静态渲染完成、交互待做 | ~55% |
| 4 | 编辑与右键菜单 | 🟢 基本完成 | ~90% |
| 5 | 数据持久化 + 对话修改 | 🟢 基本完成 | ~85% |
| 6 | 打磨与测试 | 🔴 未开始 | 0% |

---

## ✅ 已完成

### Phase 0 — 用户认证与数据库

- [x] NextAuth.js v5 + Credentials Provider + JWT strategy (`src/lib/auth.ts`)
- [x] 注册 API `/api/auth/register` 含 zod 校验、bcrypt 哈希、邮箱重复检查
- [x] Prisma 7 schema：User / Account / Session / VerificationToken / TripPlan / TravelCard / CardLink
- [x] SQLite 数据库（`dev.db`）+ libsql driver adapter
- [x] 登录/注册页面 UI（Tab 切换、错误提示）—— `src/app/login/page.tsx`
- [x] **Middleware 路由保护**（`src/middleware.ts`）—— 基于 cookie 检测，Edge 兼容，无 Prisma 依赖
- [x] **Cookie name 兼容 Auth.js v5 beta**：`authjs.session-token` / `__Secure-authjs.session-token`，支持 chunked cookies
- [x] 登录修复：`window.location.href` 全页导航确保 cookie 被正确处理

### Phase 1 — 基础框架

- [x] Next.js 16 + React 19 + TypeScript strict + Tailwind v4 + ESLint
- [x] 项目目录结构按 PRD §5.4
- [x] `AppShell` + `Toolbar` + `StatusBar`
- [x] **Toolbar 用户菜单**：头像圆形按钮 + 下拉（显示邮箱 + 退出登录），`z-20` 防止被 DayHeader 遮挡
- [x] `signOut` 登出按钮，`callbackUrl: "/login"`
- [x] Zustand store 完整实现：cards/links/messages/history/UI state + 50 步历史栈
- [x] 数据类型 + 颜色/堆叠优先级/列宽等常量（`src/lib/types.ts`）
- [x] 服务端组件 `auth()` 守卫主页（未登录重定向到 `/login`）

### Phase 2 — 对话面板

- [x] `ChatPanel` / `MessageList` / `MessageBubble` / `ChatInput` / `ParamCard`
- [x] LangGraph 三节点 graph（chatbot → planning → refinement）
- [x] `/api/chat` SSE 流式响应（text / param_card / plan_data / done / error）
- [x] 对话上下文连续：最近 20 条 user/assistant 消息随每次请求发送
- [x] DeepSeek/OpenAI 兼容 LLM 工厂（`src/lib/agent/llm.ts`）

### Phase 3 — 时间线视图（静态渲染）

- [x] `TimelineView` 水平滚动容器
- [x] `DayColumn` 单天列 + `DayHeader` sticky 列头 + 当日花费汇总
- [x] `TravelCard` 卡片渲染：6 类分类色、3 档信息密度、跨天分段虚线边缘
- [x] `CardCategoryIcon` 6 个分类 SVG
- [x] 堆叠算法（贪心图着色）—— `src/lib/utils/stack.ts`
- [x] 时间↔px 互转 + 跨天卡片分段 —— `src/lib/utils/time.ts`
- [x] `CurrentTimeLine` 当日红色时间竖线（每分钟自动刷新）
- [x] `EmptyState` 无行程占位

### Phase 4 — 编辑与右键菜单

- [x] `EditSidebar` 滑动右侧面板（340px），Escape 关闭
- [x] `CardDetailForm`：标题/分类/日期/时间/时长/地点/描述/花费/备注，debounce 800ms 自动保存
- [x] **新建卡片自动打开编辑侧栏**（`addCard` + `selectCard`）
- [x] `CardContextMenu` 右键菜单（删除 / 改分类）
- [x] **所有分类卡片均可编辑**（不再仅限景点类）
- [x] 删除卡片 + 关联 links 级联清除
- [x] 内联编辑（双击卡片标题直接修改）
- [x] `ResizeHandle` 拖拽卡片底部调整时长
- [x] **链接箭头模块已移除**（用户要求）

### Phase 5 — 数据持久化 + 对话修改

- [x] **`/api/trips` + `/api/trips/[tripId]` REST endpoints**（GET 列表 / POST 创建 / PUT 更新 / DELETE）
- [x] **store `syncToServer`**：POST（新建）或 PUT（已有 tripId），立即 localStorage 持久化
- [x] **store `scheduleSync`**：每次变更立即写 localStorage，debounce 2s 同步服务端
- [x] **store `loadFromServer`**：页面加载先恢复 localStorage（瞬显），再拉服务端最新数据覆盖
- [x] **`resetTrip` / `clearAll`** 同步清除 localStorage 缓存
- [x] **对话修改行程（Refinement）**：
  - `ChatPanel` 有行程时自动将 `tripState`（cards/links/metadata）附在 POST body
  - `/api/chat` 检测 `tripState` → 走 `REFINEMENT_PROMPT` 生成调整后的完整行程
  - 若用户请求不同目的地/日期 → 自动回退 new-plan 路径
  - `MessageList` 空态提示根据是否有行程动态切换（"把第二天的午餐换成寿司店" vs "我想去东京玩 5 天"）
- [x] 系统提示词 (`system.ts` / `refinement.ts`) 扩展支持修改场景

---

## 🔴 尚未完成（按优先级排序）

### Phase 3 续 — 时间线交互（Chunk B）

- [ ] 安装 `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities`
- [ ] `useDragCard` hook — 卡片拖拽移动（改天 / 改开始时间），含吸附对齐线
- [ ] 拖拽卡片左右边缘改时长（吸附 30 分钟刻度，光标 `ew-resize`）
- [ ] 跨天拖拽吸附
- [ ] "回到今天"按钮 + 水平滚动跳转
- [ ] 列头 sticky 与水平滚动同步验证

### Phase 6 / 收尾项

- [ ] `src/components/auth/` 抽出 `LoginForm` / `RegisterForm`（目前内联在 `login/page.tsx`）
- [ ] 键盘快捷键：Ctrl+Z/Y/Delete/Escape/Ctrl+N/Arrow Keys
- [ ] 手动编辑后 cards/links 上下文回传给 LLM（`tripState` 已包含当前数据，但未包含编辑历史）
- [ ] 每日花费汇总 + 总预算超支告警
- [ ] "重置 Demo 数据"按钮
- [ ] 单元测试（Vitest + React Testing Library）≥ 60%：`stack.ts`、`time.ts`、store actions
- [ ] E2E 测试（Playwright）：注册→登录→对话→生成→修改→持久化验证
- [ ] 错误状态打磨（LLM 失败、网络异常友好提示）
- [ ] 性能：`React.memo` / `useMemo` 优化（卡片量大时）
- [ ] 对话 history 截断优化（当前 20 条，长会话有信息丢失）

---

## 📂 文件清单（~34 个源文件）

```
src/
├── middleware.ts                                  # Edge 兼容 cookie 检测路由保护
├── app/
│   ├── layout.tsx                                 # 根布局 + SessionProvider
│   ├── page.tsx                                   # 主页（auth 守卫 + AppShell）
│   ├── login/page.tsx                             # 登录/注册页
│   └── api/
│       ├── auth/
│       │   ├── [...nextauth]/route.ts             # NextAuth v5 路由
│       │   └── register/route.ts                  # 注册 API
│       ├── chat/route.ts                          # SSE 对话 + 新规划/修改双路径
│       └── trips/
│           ├── route.ts                           # GET 列表 / POST 创建
│           └── [tripId]/route.ts                  # GET/PUT/DELETE 单个行程
├── components/
│   ├── cards/
│   │   ├── CardAnchor.tsx                         # 左右锚点
│   │   ├── CardCategoryIcon.tsx                   # 6 类 SVG
│   │   ├── CardContextMenu.tsx                    # 右键菜单
│   │   ├── ResizeHandle.tsx                       # 底部拖拽调时长
│   │   └── TravelCard.tsx                         # 卡片 + 三档密度 + 内联编辑
│   ├── chat/
│   │   ├── ChatInput.tsx
│   │   ├── ChatPanel.tsx                          # 含 tripState 上下文打包
│   │   ├── MessageBubble.tsx
│   │   ├── MessageList.tsx                        # 动态空态提示
│   │   └── ParamCard.tsx
│   ├── layout/
│   │   ├── AppShell.tsx                           # loadFromServer 初始化
│   │   ├── StatusBar.tsx
│   │   └── Toolbar.tsx                            # 用户菜单 + 登出
│   ├── sidebar/
│   │   ├── CardDetailForm.tsx                     # 全字段编辑表单
│   │   └── EditSidebar.tsx                        # 右侧滑动面板
│   └── timeline/
│       ├── CurrentTimeLine.tsx
│       ├── DayColumn.tsx
│       ├── DayHeader.tsx
│       ├── EmptyState.tsx
│       └── TimelineView.tsx
└── lib/
    ├── auth.ts                                    # NextAuth v5 配置
    ├── db.ts                                      # Prisma + libsql adapter
    ├── store.ts                                   # Zustand + localStorage + 服务端同步
    ├── types.ts                                   # 类型 + 常量
    ├── agent/
    │   ├── graph.ts                               # LangGraph 三节点（定义但未接路由）
    │   ├── llm.ts                                 # LLM 工厂
    │   ├── state.ts
    │   ├── nodes/
    │   │   ├── classifyIntent.ts                  # buildMessages + 参数解析
    │   │   └── generatePlan.ts                    # formatPlanOutput
    │   └── prompts/{system,planning,refinement}.ts
    └── utils/
        ├── stack.ts                               # 贪心着色堆叠
        └── time.ts                                # 时间↔px + 跨天分段
```

### 缺失目录

```
src/components/auth/                               # LoginForm/RegisterForm 未抽出
src/components/ui/                                 # 通用 UI primitives（按需建）
src/hooks/                                         # useDragCard 等待 Phase 3 Chunk B
```

---

## 🚀 本地开发

```powershell
# 1. 安装依赖（首次）
npm install
npx prisma generate
npx prisma migrate deploy

# 2. 配置 .env.local
#    DEEPSEEK_API_KEY="sk-..."        # 必填
#    DATABASE_URL="file:./dev.db"     # 默认
#    AUTH_SECRET="..."                # 必填

# 3. 启动
npm run dev
# → http://localhost:3000
```

测试账号：`test@example.com` / `Test1234`

---

## ⚠️ 已知约束

1. **时间线不可拖拽**：卡片只能通过侧边栏编辑，暂不支持 dnd-kit 拖拽移动/改时长（Phase 3 Chunk B）。
2. **对话 history 截断**：只回传最近 20 条，长会话有信息丢失。
3. **`deepseek-reasoner` 不能用于规划**：R1 不支持 `response_format: json_object`，需保持 `deepseek-chat`。
4. **卡片 ID 在修改后重新生成**：对话修改行程后所有卡片 UUID 刷新，撤销历史和侧栏选中会丢失。

---

## 🎯 下一步建议优先级

1. **Phase 3 Chunk B — dnd-kit 拖拽**（时间线交互核心体验）
2. **键盘快捷键**（Ctrl+Z/Y、Ctrl+N、Delete、Escape）
3. **Phase 6 测试**（`stack.ts` / `time.ts` / store actions 单测）
4. **Phase 6 打磨**（错误提示优化、性能优化、组件提取）
5. **E2E 测试**（Playwright 全流程验证）
