# 项目进度 — 智能旅游规划系统

> 对照 [`prd.md`](./prd.md) v1.2 的 6 阶段交付计划盘点。最后更新：2026-05-23。

## 总览

| Phase | 主题 | 状态 | 完成度 |
|---|---|---|---|
| 0 | 用户认证与数据库 | 🟢 基本完成 | ~95% |
| 1 | 基础框架搭建 | 🟢 基本完成 | ~90% |
| 2 | 对话面板 | 🟢 基本完成 | ~90% |
| 3 | 时间线视图与交互 | 🟢 基本完成 | ~90% |
| 4 | 编辑与右键菜单 | 🟢 基本完成 | ~90% |
| 5 | 数据持久化 + 对话修改 | 🟢 基本完成 | ~90% |
| 6 | 打磨与测试 | 🟡 进行中 | ~65% |
| 7 | 响应式布局与交互打磨 | 🟢 基本完成 | ~90% |

---

## ✅ 已完成

### Phase 0 — 用户认证与数据库

- [x] NextAuth.js v5 + Credentials Provider + JWT strategy (`src/lib/auth.ts`)
- [x] 注册 API `/api/auth/register` 含 zod 校验、bcrypt 哈希、邮箱重复检查
- [x] Prisma 7 schema：User / Account / Session / VerificationToken / TripPlan / TravelCard / CardLink / ChatMessage
- [x] SQLite 数据库（`dev.db`）+ libsql driver adapter
- [x] 登录/注册页面 UI（Tab 切换、错误提示）—— `src/app/login/page.tsx`
- [x] Middleware 路由保护（`src/middleware.ts`）—— 基于 cookie 检测，Edge 兼容
- [x] Cookie name 兼容 Auth.js v5 beta

### Phase 1 — 基础框架

- [x] Next.js 16 + React 19 + TypeScript strict + Tailwind v4 + ESLint
- [x] `AppShell` + `Toolbar` + `StatusBar` + `TripSelector`
- [x] Toolbar 用户菜单：头像圆形按钮 + 下拉（显示邮箱 + 退出登录）
- [x] Zustand store 完整实现：cards/links/messages/history/UI state + 50 步历史栈
- [x] 数据类型 + 颜色/堆叠优先级/列宽等常量（`src/lib/types.ts`）
- [x] 服务端组件 `auth()` 守卫主页

### Phase 2 — 对话面板

- [x] `ChatPanel` / `MessageList` / `MessageBubble` / `ChatInput` / `ParamCard`
- [x] LangGraph 三节点 graph（chatbot → planning → refinement）
- [x] `/api/chat` SSE 流式响应（text / param_card / plan_data / done / error）
- [x] 对话上下文连续：最近 20 条 user/assistant 消息随每次请求发送
- [x] DeepSeek/OpenAI 兼容 LLM 工厂（`src/lib/agent/llm.ts`）
- [x] ChatPanel 可折叠/展开（40px ↔ 360px，平滑过渡）
- [x] LLM 生成中显示 loading 提示条（"AI 正在为您规划行程..."）
- [x] param_card 与文本气泡共存（不再覆盖消息 type）

### Phase 3 — 时间线视图与交互

- [x] `TimelineView` 水平滚动容器 + ResizeObserver 动态列宽
- [x] `DayColumn` 单天列 + `DayHeader` sticky 列头 + 当日花费汇总
- [x] `TravelCard` 卡片渲染：6 类分类色、3 档信息密度、跨天分段虚线边缘
- [x] `CardCategoryIcon` 6 个分类 SVG
- [x] 堆叠算法（贪心图着色）—— `src/lib/utils/stack.ts`
- [x] 时间↔px 互转 + 跨天卡片分段 + `computeDaySpan` —— `src/lib/utils/time.ts`
- [x] `CurrentTimeLine` 当日红色时间竖线（每分钟自动刷新）
- [x] `EmptyState` 无行程占位
- [x] @dnd-kit/core 拖拽卡片移动（改天 / 改时间，吸附 30 分钟）
- [x] `ResizeHandle` 拖拽卡片左右边缘调整时长/开始时间（吸附 30 分钟）
- [x] 跨天卡片拖拽/缩放支持（唯一 draggable ID 按 segment 区分）
- [x] 双击时间线空白区域创建新卡片（`xToTime` 精确定位）
- [x] "回到今天"按钮 + 水平滚动跳转
- [x] 鼠标滚轮上下 → 时间线左右滚动（`{ passive: false }`）
- [x] `TimelineContext` 动态列宽/小时宽度/卡片基准线偏移
- [x] 卡片基准线位于页面 25% 高度处
- [x] 卡片尺寸增大：CARD_MIN_WIDTH=80, CARD_DEFAULT_HEIGHT=66
- [x] `CardTooltip` hover 显示详情（标题/分类/时间/地点/花费）

### Phase 4 — 编辑与右键菜单

- [x] `EditSidebar` 滑动右侧面板（340px），Escape 关闭
- [x] `CardDetailForm`：标题/分类/日期/开始时间/结束时间（含跨天偏移）/时长滑块/地点/花费/描述/备注
- [x] 开始时间 ↔ 结束时间 ↔ 时长 双向联动
- [x] 统一防抖保存（`pendingRef` 累积 pending 变更，800ms 批量 flush）
- [x] 新建卡片自动打开编辑侧栏
- [x] `CardContextMenu` 右键菜单（删除 / 复制 / 改分类）
- [x] 内联编辑（双击卡片标题直接修改）
- [x] 删除卡片 + 关联 links 级联清除

### Phase 5 — 数据持久化 + 对话修改

- [x] `/api/trips` + `/api/trips/[tripId]` REST endpoints（GET 列表 / POST 创建 / PUT 更新 / DELETE）
- [x] store `syncToServer`：POST（新建）或 PUT（已有 tripId），先 localStorage 持久化再 API
- [x] store `scheduleSync`：每次变更立即写 localStorage，debounce 2s 同步服务端
- [x] store `loadFromServer`：页面加载先恢复 localStorage（瞬显），再拉服务端最新数据
  - [x] 本地 tripId 与服务端不同时保留本地数据（防止 AI 生成的新数据被旧数据覆盖）
- [x] store `setTrip`：立即 persistState + syncToServer
- [x] `resetTrip` / `clearAll` 同步清除 localStorage 缓存
- [x] 对话修改行程（Refinement）：自动附 `tripState`、双路径（new-plan / refinement）
- [x] `MessageList` 空态提示根据是否有行程动态切换
- [x] `resizeCard` / `moveCard` 自动计算 `daySpan`（不再手动维护）

### Phase 6 — 打磨与测试

- [x] 键盘快捷键：Ctrl+Z/Y/Shift+Z、Ctrl+N、Ctrl+S、Delete/Backspace、Escape
- [x] `useHotkeys` hook + Escape 优先级链（侧栏 → 右键菜单 → 内联编辑）
- [x] 撤销/重做（50 步历史栈）
- [x] 单元测试 40 个：`time.test.ts` + `stack.test.ts`（Vitest）
- [x] `React.memo` 优化：DayColumn / TravelCard / CardCategoryIcon
- [x] 错误提示优化：LLM 失败可重试、网络异常友好提示
- [x] POST /api/trips try/catch + 错误详情返回

### Phase 7 — 响应式布局与交互打磨

- [x] ChatPanel 折叠/展开双态（40px ↔ 360px，`transition-all duration-200`）
- [x] 动态日列宽度（ResizeObserver → TimelineContext → DayColumn/TravelCard）
- [x] 滚轮映射上下→左右滚动
- [x] 卡片 hover tooltip（CardTooltip 组件）
- [x] 卡片基准线下移至 25vh
- [x] 卡片尺寸增大（最小尺寸也能显示时间+行程信息）
- [x] 跨天卡片全面修复（拖拽/缩放/自动 daySpan）
- [x] CardDetailForm 结束时间编辑 + 双向联动
- [x] `<body>` suppressHydrationWarning（消除浏览器扩展 hydration 警告）

---

## 🔴 尚未完成（按优先级排序）

- [ ] `src/components/auth/` 抽出 `LoginForm` / `RegisterForm`（目前内联在 `login/page.tsx`）
- [ ] 每日花费汇总 + 总预算超支告警
- [ ] "重置 Demo 数据"按钮
- [ ] 对话 history 截断优化（当前 20 条，长会话有信息丢失）
- [ ] E2E 测试（Playwright）：注册→登录→对话→生成→修改→持久化验证

- [ ] 跨设备同步数据冲突处理优化

---

## 📂 文件清单（~40 个源文件）

```
src/
├── middleware.ts
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── login/page.tsx
│   └── api/
│       ├── auth/[...nextauth]/route.ts
│       ├── auth/register/route.ts
│       ├── chat/route.ts
│       └── trips/
│           ├── route.ts
│           └── [tripId]/route.ts
├── components/
│   ├── cards/
│   │   ├── TravelCard.tsx
│   │   ├── CardCategoryIcon.tsx
│   │   ├── CardAnchor.tsx
│   │   ├── CardContextMenu.tsx
│   │   ├── CardTooltip.tsx
│   │   └── ResizeHandle.tsx
│   ├── chat/
│   │   ├── ChatPanel.tsx
│   │   ├── MessageList.tsx
│   │   ├── MessageBubble.tsx
│   │   ├── ChatInput.tsx
│   │   └── ParamCard.tsx
│   ├── layout/
│   │   ├── AppShell.tsx
│   │   ├── Toolbar.tsx
│   │   ├── StatusBar.tsx
│   │   └── TripSelector.tsx
│   ├── sidebar/
│   │   ├── EditSidebar.tsx
│   │   └── CardDetailForm.tsx
│   └── timeline/
│       ├── TimelineView.tsx
│       ├── DayColumn.tsx
│       ├── DayHeader.tsx
│       ├── CurrentTimeLine.tsx
│       └── EmptyState.tsx
└── lib/
    ├── auth.ts
    ├── db.ts
    ├── store.ts
    ├── types.ts
    ├── agent/
    │   ├── graph.ts
    │   ├── llm.ts
    │   ├── state.ts
    │   ├── nodes/{classifyIntent,generatePlan}.ts
    │   └── prompts/{system,planning,refinement}.ts
    ├── contexts/
    │   └── TimelineContext.ts
    ├── hooks/
    │   └── useHotkeys.ts
    └── utils/
        ├── stack.ts
        ├── time.ts
        └── __tests__/{time,stack}.test.ts
```

---

## 🚀 本地开发

```powershell
npm install
npx prisma generate
npx prisma migrate deploy

# 配置 .env.local
#   DEEPSEEK_API_KEY="sk-..."  # 必填
#   DATABASE_URL="file:./dev.db"
#   AUTH_SECRET="..."           # 必填

npm run dev
# → http://localhost:3000
```

测试账号：`test@example.com` / `Test1234`

---

## ⚠️ 已知约束

1. **`deepseek-reasoner` 不能用于规划**：R1 不支持 `response_format: json_object`，需保持 `deepseek-chat`。
2. **卡片 ID 在 AI 修改后重新生成**：对话修改行程后所有卡片 UUID 刷新，撤销历史和侧栏选中会丢失。
3. **对话 history 截断**：只回传最近 20 条，长会话有信息丢失。
4. **服务端同步 500 偶发**：AI 生成新 trip 后 PUT 404 → fallback POST，偶发 Prisma 错误，已加详细日志待定位。

---

## 🎯 下一步建议优先级

1. **TripSelector 宽度优化** — 下拉列表信息显示不全
2. **E2E 测试**（Playwright 全流程验证）
3. **预算超支告警** — 每日花费汇总 + 红黄预警
4. **组件提取** — LoginForm / RegisterForm 从 page.tsx 抽出
