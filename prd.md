# PRD: 智能旅游规划系统 (Intelligent Travel Planning System)

> **版本**: v1.2  
> **状态**: Draft (Updated - 时间线视图重构：列内水平时间轴，无行网格)  
> **最后更新**: 2026-05-21

---

## 目录

1. [项目概述](#1-项目概述)
2. [用户故事](#2-用户故事)
3. [功能需求](#3-功能需求)
4. [UI/UX 详细设计](#4-uiux-详细设计)
5. [系统架构](#5-系统架构)
6. [数据模型](#6-数据模型)
7. [API 接口设计](#7-api-接口设计)
8. [核心交互流程](#8-核心交互流程)
9. [非功能性需求](#9-非功能性需求)
10. [技术选型](#10-技术选型)
11. [里程碑与交付计划](#11-里程碑与交付计划)
12. [风险与假设](#12-风险与假设)

---

## 1. 项目概述

### 1.1 项目背景

当前旅游规划工具（如 Google Trips、行程助手等）多为静态模板或纯手动编辑，无法结合大语言模型（LLM）的智能推理能力，动态生成个性化行程。本项目旨在构建一个**对话驱动 + 可视化编辑**的旅游规划系统 Demo，用户通过自然语言描述需求（目的地、时间、预算），系统调用 LLM 自动生成行程方案，并以**可拖拽卡片 + 时间线网格**的形式呈现，支持用户自由调整。

### 1.2 项目目标

构建一个基于 Next.js 的 Web 端 Demo，实现以下核心能力：

1. **对话式输入**：用户在聊天面板中描述旅行需求，系统基于 LangGraph 架构管理对话状态与规划流程。
2. **LLM 智能规划**：调用 LLM 根据对话上下文（目的地、日期范围、预算、偏好）生成完整的行程方案。
3. **时间线可视化**：以"天"为列，列内时间从左到右流动的横向布局展示行程卡片，卡片宽度由持续时间决定，跨天卡片自然横跨多列。
4. **自由编辑**：卡片支持拖拽排序、跨天拉伸、手动创建/删除/编辑，卡片之间通过有向箭头建立前置/后置依赖关系。
5. **实时联动**：对话面板与时间线视图双向同步——对话修改行程 → 视图更新；视图手动调整 → 对话上下文感知。

### 1.3 目标用户

- 自由行游客，希望快速生成行程草稿并手动微调。
- 旅行规划爱好者，偏好可视化拖拽而非纯文本编辑。
- Demo 受众：产品评审、技术验证、投资者演示。

### 1.4 不做（Out of Scope for Demo）

- 真实酒店/机票/景点 API 对接（使用 LLM 生成模拟数据）
- 多人协作编辑
- 移动端适配（仅桌面端）
- 行程导出（PDF/图片）
- 国际化（仅中文）
- 地图集成
- 支付/预订功能

---

## 2. 用户故事

| ID | 角色 | 需求 | 验收标准 |
|----|------|------|----------|
| US-01 | 用户 | 在对话框中输入目的地、日期、预算，系统能理解并提取关键参数 | 对话面板能正确识别并回显提取的参数（目的地、起止日期、预算） |
| US-02 | 用户 | 系统根据我的需求，自动生成一份包含多个行程点的旅行计划 | 生成至少包含 3 个行程点的计划，每个行程点有时间、地点、描述、预估花费 |
| US-03 | 用户 | 在时间线视图中以卡片形式查看所有行程，卡片按天分列、列内按时间水平排列 | 每个行程点渲染为一张卡片，位于正确的日期列，卡片水平位置和宽度反映起止时间 |
| US-04 | 用户 | 拖拽卡片到其他天或调整时间，系统保存新的时间安排 | 拖拽卡片到不同列改变日期；拖拽左右边缘调整起止时间/持续时间；跨天卡片跨越列边界渲染 |
| US-05 | 用户 | 在卡片之间手动建立/取消有向链接，表示行程先后顺序 | 点击卡片锚点拖拽到另一卡片，生成箭头；右键箭头可删除 |
| US-06 | 用户 | 手动创建空白卡片，自定义行程内容 | 点击"添加行程"按钮或双击空白区域，创建新卡片并弹出编辑面板 |
| US-07 | 用户 | 编辑卡片的标题、描述、地点、花费、备注 | 点击卡片弹出编辑侧栏/弹窗，修改后保存即时反映在卡片上 |
| US-08 | 用户 | 删除不需要的行程卡片 | 点击删除按钮或按 Delete 键，卡片及其关联链接被移除 |
| US-09 | 用户 | 在对话中要求修改行程（如"把第二天的博物馆换到第三天"），系统理解并执行 | LLM 正确解析修改意图，更新对应卡片，视图同步刷新 |
| US-10 | 用户 | 通过对话追加新的行程点 | LLM 生成新行程点并插入到合理的时间位置 |
| US-11 | 用户 | 撤销/重做编辑操作 | Ctrl+Z / Ctrl+Y 或工具栏按钮，支持至少 20 步历史 |
| US-12 | 用户 | 看到每天的预算花费汇总 | 每列顶部显示该日总花费，与总预算对比 |
| US-A1 | 用户 | 使用邮箱和密码注册新账号 | 输入邮箱+密码+确认密码，提交后收到验证提示，自动登录进入主界面 |
| US-A2 | 用户 | 使用已注册的邮箱和密码登录系统 | 输入正确凭据后进入主界面；输错时显示友好错误提示 |
| US-A3 | 用户 | 登录后访问自己的行程数据，不同用户数据隔离 | 用户 A 登录后看不到用户 B 的行程；登出后再登录仍可恢复自己的数据 |
| US-A4 | 用户 | 安全退出登录 | 点击登出按钮后清除会话，回到登录页，再次访问需要重新登录 |

---

## 3. 功能需求

### 3.1 对话面板 (Chat Panel)

#### FR-1.1 对话界面
- 左侧或底部固定面板，包含消息列表和输入框。
- 支持流式输出（streaming），LLM 回复逐字/逐 token 显示。
- 消息类型支持：纯文本、参数确认卡片（目的地/日期/预算）、行程摘要卡片。

#### FR-1.2 意图识别与参数提取
- 系统自动从用户消息中提取：目的地（城市/国家）、出发/返回日期、总预算、同行人数、兴趣偏好（美食/文化/自然/购物等）。
- 参数不完整时，LLM 主动追问缺失项（如"请问您计划几号出发？"）。
- 提取的参数在对话中以结构化卡片展示，用户可直接修改。

#### FR-1.3 行程生成触发
- 用户确认参数后（或明确说"开始规划"），系统触发行程生成流程。
- 生成过程显示进度指示（"正在规划第 1 天..."）。
- 生成完成后，时间线视图自动刷新并滚动到第一天。

#### FR-1.4 对话修改行程
- 用户输入自然语言修改指令，如：
  - "把卢浮宫换到下午"
  - "第三天安排轻松一点"
  - "增加一个当地美食体验"
  - "删除最后一天的购物行程"
- LLM 结合当前行程状态和修改指令，更新行程数据。
- 修改完成后对话输出变更摘要，视图同步更新。

### 3.2 时间线视图 (Timeline View)

#### FR-2.1 列布局
- **列为天**：每一列代表一天，列头显示日期（如 "Day 1 — 5月21日 周三"）以及该天的时间范围（如 "06:00 — 次日 02:00"）。
- **列内水平时间轴**：每列内部的时间从左到右流动，列宽对应一天的时间跨度（如 20 小时），卡片在列内的水平位置和宽度由时间决定。
- **无行无网格**：不存在传统的小时行网格，卡片直接放置在列内，按其时间自由布局。
  - **时间不重合的卡片**：默认放置在同一基线（同一行），按开始时间从左到右自然排列，水平位置不同故互不遮挡。
  - **时间重合的卡片**：当两张或多张卡片的时间段发生重叠时，触发竖向堆叠——第 1 张在基线，第 2 张向下偏移一行，以此类推（堆叠优先级：交通 > 住宿 > 景点 > 餐饮 > 购物 > 其他）。堆叠行为由前端布局引擎自动计算，无需用户手动调整。
- **列间隔**：各列之间有清晰的分隔线，列头固定在顶部（sticky），横向滚动时列头同步移动。

#### FR-2.2 行程卡片
- 每张卡片表示一个行程点，包含以下信息：
  - 标题（必填）
  - 时间段（如 "09:00 - 11:30" 或 "Day1 22:00 — Day2 08:00"）
  - 地点/名称
  - 描述（可选，2 行截断）
  - 预估花费（可选）
  - 分类图标（交通/景点/餐饮/住宿/购物/其他）
- **卡片水平位置**（列内）：卡片左侧 X 坐标 = 该行程开始时间在当天时间轴上的比例位置。例如：08:00 出发的行程，其左边缘位于列宽的 10% 处（假设列覆盖 06:00-次日02:00，共 20h，08:00 = 第 2 小时）。
- **卡片宽度**：持续时间决定卡片宽度（1 小时 = 列宽的 1/20，例如 20h 列宽 = 280px，则 1h = 14px）。最小宽度 40px（约 3 小时），确保文字可读。
- **卡片竖向层叠**：时间重合时按 FR-2.1 定义的优先级自动竖向堆叠，不覆盖。
- **卡片跨天**：若行程跨天（如夜间火车 22:00 ~ 次日 08:00），该卡片横跨多个列，跨天边界处有渐变/虚线过渡标识。
- 卡片颜色按分类区分（交通=蓝色、景点=绿色、餐饮=橙色、住宿=紫色、购物=粉色、其他=灰色）。
- **信息密度自适应**：卡片显示内容按宽度自动分级（详见 4.2 卡片设计规范），窄卡片（< 80px）仅显示图标 + 时间段，单击弹出详情浮层。

#### FR-2.3 卡片交互
- **拖拽移动**：拖拽卡片可将其移动到其他天、或在同一天内改变起始时间。拖拽时卡片半透明 + 显示吸附对齐线（对齐其他卡片的起止边缘）。
- **拖拽调整时长**：拖拽卡片左边缘改变开始时间，拖拽右边缘改变结束时间（即调整宽度/持续时间）。拖拽边缘时光标变为 `ew-resize`，吸附到 30 分钟刻度。
- **拖拽跨天**：拖拽卡片右边缘跨越列边界时，卡片自动拉伸至下一列，成为跨天卡片（视觉上跨列渲染）。
- **点击选中**：单击选中卡片（宽度 ≥ 80px），高亮边框，右侧弹出编辑侧栏。
- **缩略卡片点击**：宽度 < 80px 的卡片，单击不选中不打开侧栏，而是在卡片旁弹出详情浮层（Popover），显示完整行程信息。浮层内提供"编辑详情"按钮可打开侧栏。
- **双击编辑**：双击卡片标题进入内联编辑模式。
- **删除**：选中卡片后按 Delete/Backspace 或点击工具栏删除按钮。
- **右键菜单**：复制、删除、更改分类、添加链接、拆分跨天卡片。

#### FR-2.4 有向链接（箭头）
- 卡片右侧有**输出锚点**（小圆点），左侧有**输入锚点**。
- 从输出锚点拖拽到另一卡片的输入锚点，建立"前置→后置"链接。
- 链接渲染为带箭头的 SVG 贝塞尔曲线，颜色与卡片分类一致。
- 选中链接后高亮，可按 Delete 删除。
- 链接语义：表示逻辑先后顺序（不强制时间先后，允许用户灵活安排）。

#### FR-2.5 自由创建卡片
- **方式 1**：在列内空白区域双击，以该水平位置对应的时间创建新卡片，弹出编辑面板。
- **方式 2**：点击工具栏"+ 新建行程"按钮，默认创建在当天 09:00。
- **方式 3**：从左侧行程模板库拖入预设模板（如"景点参观2h""午餐1h"等）。

#### FR-2.6 导航
- **水平滚动**查看多天行程（仅水平方向）。
- **"回到今天"** 按钮快速定位到当前日期列。

### 3.3 编辑侧栏 (Edit Sidebar)

- 选中卡片后在右侧滑出。
- 编辑字段：标题、分类、日期、开始时间、结束时间/持续时间、地点、描述、花费、备注。
- 实时预览：修改时间字段时，左侧卡片**宽度和水平位置**实时更新。
- 保存按钮 + 自动保存（debounce 1s）。

### 3.4 顶部工具栏

- 行程标题（可编辑）
- 总览信息：目的地、日期范围、总预算、已规划花费/预算占比进度条
- 按钮组：撤销、重做、添加行程、清空全部、导出（预留）

### 3.5 数据持久化

- 行程数据通过 REST API 持久化到服务端数据库（PostgreSQL/SQLite），按用户隔离。
- 前端通过 Zustand 管理运行时状态，通过 debounced API 调用同步到服务端。
- 页面加载时自动从服务端拉取当前用户的行程列表。
- 提供"重置 Demo 数据"按钮加载预设示例行程（写入当前用户数据）。

### 3.6 用户认证 (Authentication)

#### FR-6.1 注册
- 注册表单字段：邮箱（必填，格式校验）、密码（必填，≥8 位，含字母+数字）、确认密码（必填，一致性校验）。
- 提交后前端校验 → 后端校验 → 密码 bcrypt 哈希存储 → 自动创建用户记录 → 返回登录态。
- 邮箱已注册时提示"该邮箱已被注册，请直接登录"并提供跳转链接。
- 注册成功后自动跳转到主界面。

#### FR-6.2 登录
- 登录表单字段：邮箱、密码。
- 提交后验证凭据 → 生成 JWT Session Token（httpOnly cookie）+ 可选 refresh token。
- 支持"记住我"（延长 session 有效期至 7 天，否则为浏览器会话级）。
- 错误处理：密码错误提示"密码不正确"（不暴露用户是否存在，"邮箱未注册"单独区分以帮助用户正确操作）。

#### FR-6.3 登录态维护
- 使用 NextAuth.js (Auth.js v5) 管理认证会话。
- Session token 存储在 httpOnly secure cookie 中，防止 XSS 窃取。
- 页面刷新后自动恢复登录态（无需重新登录）。
- 会话过期后自动跳转到登录页。

#### FR-6.4 登出
- 工具栏右上角显示用户头像/邮箱缩写 + 下拉菜单。
- 菜单包含"我的行程""设置""退出登录"。
- 点击退出登录后清除 session cookie，跳转到登录页。

#### FR-6.5 路由保护
- 未登录用户访问任何页面均重定向到 `/login`（白名单：`/login`、`/register` 除外）。
- 已登录用户访问 `/login` 或 `/register` 重定向到主页 `/`。
- 使用 Next.js Middleware 实现路由级别的认证守卫。

#### FR-6.6 数据隔离
- 每个用户的行程数据与用户 ID 关联，存储在服务端数据库中。
- 前端仅能获取和操作当前登录用户的行程。
- API 层基于 session 中的 userId 做数据权限校验。

---

## 4. UI/UX 详细设计

### 4.1 整体布局

```
┌──────────────────────────────────────────────────────────────────────┐
│  顶部工具栏 (Toolbar)                                                  │
│  [标题: 东京之旅] [5/21-5/25] [预算: ¥15,000 ████░░░░ 60%] [撤销][重做][+] │
├──────────────┬───────────────────────────────────────────────────────┤
│   对话面板    │              时间线视图（仅水平滚动）                    │
│  (Chat)      │                                                        │
│              │ ┌─ Day 1 ──────────┬─ Day 2 ──────────┬─ Day 3 ──────┐ │
│ ┌──────────┐ │ │ 5月21日 周三      │ 5月22日 周四      │ 5月23日 周五   │ │
│ │ User:     │ │ │ 06:00 — 次日02:00│ 06:00 — 次日02:00│ 06:00—次日02:00│ │
│ │ 东京5天   │ │ ├──────────────────┼──────────────────┼──────────────┤ │
│ └──────────┘ │ │                   │                  │              │ │
│ ┌──────────┐ │ │ ┌────┐            │  ┌──────────┐   │              │ │
│ │ AI: 好的  │ │ │ │航班│            │  │ 浅草寺    │   │  ┌───────┐  │ │
│ │ 已规划... │ │ │ │2h  │            │  │ 09-11:30  │──→│  │ 秋叶原 │  │ │
│ └──────────┘ │ │ └──┬─┘            │  └────┬─────┘   │  │ 14-17  │  │ │
│              │ │    ↓              │       │          │  └───┬───┘  │ │
│ ┌──────────┐ │ │ ┌────────┐        │  ┌────┴───┐     │      │      │ │
│ │ 输入框... │ │ │ │酒店入住│        │  │ 午餐    │     │  ┌───┴───┐ │ │
│ └──────────┘ │ │ │ 15:00  │        │  │ 12-13   │     │  │ 晚餐   │ │ │
│              │ │ └────────┘        │  └────────┘     │  │ 19-20  │ │ │
│              │ │                   │                  │  └───────┘ │ │
│              │ │ ┌─────────────────┴──────┐           │            │ │
│              │ │ │   夜间巴士 (跨天)        │           │            │ │
│              │ │ │ Day1 22:00→Day2 08:00  │           │            │ │
│              │ │ └────────────────────────┘           │            │ │
├──────────────┴───────────────────────────────────────────────────────┤
│  状态栏: 共 12 个行程 | 上次同步: 10:32                                 │
└──────────────────────────────────────────────────────────────────────┘
```

**说明**：
- 每列代表一天，列宽固定（280px），列头显示日期 + 该天覆盖的时间段。
- 列内时间从左到右流动：卡片左边缘 = 开始时间的比例位置，卡片宽度 = 持续时间的比例长度。
- 时间不重合的卡片共享同一基线，时间重合时自动竖向堆叠（按优先级），避免遮挡。
- 跨天卡片（如夜间巴士）横跨多个列，在列边界处有渐变过渡。

### 4.2 卡片设计规范

- **最小宽度**：30px（约 2 小时行程），低于此宽度时卡片缩放至 30px 并标记省略号
- **默认高度**：48px（当列内无时间冲突时）
- **宽度计算**：1 小时 = 列宽的 1/20（列宽 280px → 1h = 14px）
- **圆角**：8px
- **阴影**：`0 1px 3px rgba(0,0,0,0.12)`，hover 时提升至 `0 4px 12px rgba(0,0,0,0.15)`
- **锚点**：左右侧各一个 8px 圆点，hover 时放大至 12px，变为可拖拽状态（grab 光标）
- **分类图标**：卡片左上角 16px 图标
- **信息密度分级**：卡片宽度决定显示内容的多寡，自动切换：

  | 宽度 | 显示内容 | 交互 |
  |------|---------|------|
  | ≥ 120px | 全量：标题 + 时间段 + 地点 + 描述（1行截断）+ 花费 + 图标 | 单击选中（开侧栏），双击编辑标题 |
  | 80~120px | 中等：标题 + 时间段 + 地点 + 图标 | 同上 |
  | < 80px | 缩略：仅图标 + 时间段（如 "09:00-10:30"），地点以 tooltip 显示 | **单击弹出详情浮层**（Popover），显示完整信息 + "编辑"按钮可打开侧栏；双击进入内联编辑 |

- **详情浮层**（宽度 < 80px 的卡片）：单击后在该卡片旁边弹出 280px 宽的 Popover，含完整标题、时间段、地点、描述、花费、分类标签、备注，底部两个按钮"编辑详情"（打开侧栏）和"关闭"。再次单击卡片或点击浮层外部关闭。
- **拖拽边缘热区**：卡片左右 6px 区域为拖拽调整时长的热区，光标 `ew-resize`。缩略卡片（< 80px）的拖拽热区缩小至左右 4px，避免与点击查看详情的操作冲突。

### 4.3 列布局规范

- **列宽**：固定 280px
- **列内时间跨度**：每列覆盖 20 小时（06:00 — 次日 02:00），视为该天的时间窗口
- **列内映射**：1 小时 = 14px 水平宽度（280 ÷ 20）
- **列头**：高度 48px，固定吸顶（sticky），显示日期 + 时间范围（如 "5月21日 周三 · 06:00-02:00"）
- **列分隔线**：列之间 1px 实线分隔，颜色 `#E5E7EB`
- **当前时间指示**：若旅行日期包含今天，则在对应列内绘制红色竖线标记当前时间（比例位置）
- **滚动**：仅水平方向支持滚动（`overflow-x: auto`），列头仅水平跟随；竖直方向无滚动，每列高度自适应内容
- **最小列高度**：200px（空列也有占位）

### 4.4 链接箭头规范

- 线型：`stroke-width: 2px`，实线
- 箭头：终点处 8px 三角形
- 颜色：与源卡片分类色一致，透明度 0.7
- 路径：贝塞尔曲线，控制点偏移使曲线向外弯曲避免遮挡卡片
- hover：线条加粗至 3px，透明度 1.0

### 4.5 响应式适配

Demo 阶段仅适配桌面端（最小宽度 1280px）。对话面板默认宽度 360px，可拖拽调整至 280px~500px。

### 4.6 登录/注册页面

#### 4.6.1 布局
```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                    [App Logo / 标题]                      │
│                智能旅游规划系统                            │
│                                                          │
│            ┌─────────────────────────────┐               │
│            │  登录 / 注册  (Tab 切换)     │               │
│            │                             │               │
│            │  邮箱: [________________]   │               │
│            │  密码: [________________]   │               │
│            │  (注册时: 确认密码)          │               │
│            │                             │               │
│            │  [□ 记住我]    忘记密码?     │               │
│            │                             │               │
│            │  [═══════ 登  录 ═══════]   │               │
│            │                             │               │
│            │  还没有账号？立即注册 →       │               │
│            └─────────────────────────────┘               │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

#### 4.6.2 设计规范
- 居中卡片布局，最大宽度 420px。
- 顶部 Logo + 系统名称。
- 登录/注册通过 Tab 切换，默认显示登录 Tab。
- 表单字段带图标前缀（邮箱=信封图标、密码=锁图标）。
- 提交按钮全宽，主题色（蓝色渐变）。
- 切换链接："还没有账号？立即注册 →" / "已有账号？去登录 →"。
- 错误提示以红色文字显示在对应字段下方。
- 成功登录后显示 300ms 过渡动画，跳转到主界面。
- 背景为旅行主题的渐变色或柔和插图。

---

## 5. 系统架构

### 5.1 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser (Next.js Client)                  │
│  ┌───────────┐  ┌──────────────────┐  ┌────────────────┐   │
│  │ Chat UI   │  │ Timeline Canvas  │  │ Edit Sidebar   │   │
│  │ (React)   │  │ (React + dnd-kit │  │ (React)        │   │
│  │           │  │  + SVG arrows)   │  │                │   │
│  └─────┬─────┘  └────────┬─────────┘  └───────┬────────┘   │
│        │                 │                     │            │
│  ┌─────┴─────────────────┴─────────────────────┴──────┐     │
│  │              Zustand Store (State Management)       │     │
│  │  - tripPlan, cards[], links[], chatMessages[]      │     │
│  │  - authState (user, session), editHistory[]        │     │
│  │  - selectedCardId, uiState                         │     │
│  └───────────────────────┬────────────────────────────┘     │
│                          │                                   │
│  ┌───────────────────────┴────────────────────────────┐     │
│  │    NextAuth.js Session Provider (React Context)     │     │
│  └───────────────────────┬────────────────────────────┘     │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │  HTTP (Server Actions / API Routes)
┌──────────────────────────┼───────────────────────────────────┐
│               Next.js Server (API Layer)                      │
│  ┌───────────────────────┴────────────────────────────┐     │
│  │          NextAuth.js Auth Handler (auth.ts)         │     │
│  │  ┌──────────┐  ┌───────────┐  ┌────────────────┐  │     │
│  │  │ Credential│  │ Session   │  │ JWT Callback   │  │     │
│  │  │ Provider  │  │ Callback  │  │                │  │     │
│  │  └──────────┘  └───────────┘  └────────────────┘  │     │
│  └───────────────────────┬────────────────────────────┘     │
│                          │                                   │
│  ┌───────────────────────┴────────────────────────────┐     │
│  │              LangGraph Agent Runtime                │     │
│  │  ┌────────────┐  ┌───────────┐  ┌──────────────┐  │     │
│  │  │ Intent     │  │ Parameter │  │ Generate     │  │     │
│  │  │ Classifier ├─→│ Extractor ├─→│ Travel Plan  │  │     │
│  │  │ Node       │  │ Node      │  │ Node         │  │     │
│  │  └────────────┘  └───────────┘  └──────┬───────┘  │     │
│  │                                        │           │     │
│  │                      ┌─────────────────┴───────┐   │     │
│  │                      │ Refine / Modify Plan   │   │     │
│  │                      │ Node                   │   │     │
│  │                      └─────────────────────────┘   │     │
│  └───────────────────────┬────────────────────────────┘     │
│                          │                                   │
│  ┌───────────────────────┴────────────────────────────┐     │
│  │              LLM Provider (OpenAI / Anthropic)      │     │
│  └────────────────────────────────────────────────────┘     │
│                          │                                   │
│  ┌───────────────────────┴────────────────────────────┐     │
│  │         Database (PostgreSQL / SQLite)              │     │
│  │  ┌──────────┐  ┌───────────┐  ┌────────────────┐  │     │
│  │  │  users   │  │ trip_plans│  │  travel_cards  │  │     │
│  │  │  table   │  │  table    │  │  table         │  │     │
│  │  └──────────┘  └───────────┘  └────────────────┘  │     │
│  │  ┌──────────┐  ┌───────────┐                       │     │
│  │  │card_links│  │  sessions │  (NextAuth.js 自动)   │     │
│  │  │ table    │  │  table    │                       │     │
│  │  └──────────┘  └───────────┘                       │     │
│  └────────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────────┘
```

### 5.2 LangGraph Agent 设计

#### State 定义

```typescript
interface TripPlanState {
  // 对话历史
  messages: BaseMessage[];
  
  // 提取的参数
  destination: string | null;
  startDate: string | null;
  endDate: string | null;
  budget: number | null;
  travelers: number;
  preferences: string[];
  
  // 行程数据
  cards: TravelCard[];
  links: CardLink[];
  
  // 流程控制
  stage: 'collecting_params' | 'generating' | 'reviewing' | 'refining';
  missingParams: string[];
}
```

#### Graph 节点

```
                    ┌──────────┐
                    │  START   │
                    └────┬─────┘
                         │
                    ┌────▼─────┐
                    │ classify │  ← 意图分类
                    │ intent   │
                    └────┬─────┘
                         │
              ┌──────────┼──────────┐
              │          │          │
         [params     [planning   [general
         incomplete]  intent]    question]
              │          │          │
         ┌────▼────┐ ┌──▼───┐ ┌───▼──────┐
         │ extract │ │check │ │ answer   │
         │ params  │ │params│ │ question │
         └────┬────┘ └──┬───┘ └───┬──────┘
              │          │          │
              │     ┌────▼────┐     │
              │     │generate │     │
              │     │ plan    │     │
              │     └────┬────┘     │
              │          │          │
              └──────────┼──────────┘
                         │
                    ┌────▼─────┐
                    │ format   │
                    │ response │
                    └────┬─────┘
                         │
                    ┌────▼─────┐
                    │   END    │
                    └──────────┘
```

#### 节点详细说明

| 节点 | 输入 | 输出 | 调用的 LLM 能力 |
|------|------|------|-----------------|
| `classify_intent` | 用户最新消息 | 意图分类标签 + 置信度 | Function Calling / Structured Output |
| `extract_params` | 完整对话历史 | 提取的参数键值对 + 缺失参数列表 | Structured Output (JSON Schema) |
| `check_params` | 当前已收集参数 | 参数是否齐全的布尔判断 | 规则逻辑（非 LLM） |
| `generate_plan` | 目的地、日期范围、预算、偏好 | 完整的旅行计划（cards + links） | Structured Output (JSON Array) + Prompt Engineering |
| `refine_plan` | 当前行程 + 用户修改指令 | 更新后的 cards + links + 变更说明 | Structured Output + 上下文注入 |
| `answer_question` | 用户问题 + 上下文 | 文本回复 | 普通 Chat Completion |
| `format_response` | 当前状态 + 下一步动作 | 用户可见的回复文本 | Prompt Engineering |

### 5.3 前端状态管理 (Zustand Store)

```typescript
interface AppStore {
  // 行程数据
  tripTitle: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  
  // 卡片与链接
  cards: TravelCard[];
  links: CardLink[];
  
  // 对话
  messages: ChatMessage[];
  isStreaming: boolean;
  
  // UI 状态
  selectedCardId: string | null;
  isSidebarOpen: boolean;

  // 历史（撤销/重做）
  history: HistorySnapshot[];
  historyIndex: number;
  
  // Actions
  sendMessage: (text: string) => Promise<void>;
  addCard: (card: Partial<TravelCard>) => void;
  updateCard: (id: string, updates: Partial<TravelCard>) => void;
  deleteCard: (id: string) => void;
  moveCard: (id: string, newDay: number, newStartHour: number, newStartMinute: number) => void;
  resizeCard: (id: string, newDurationMinutes: number) => void;
  addLink: (fromId: string, toId: string) => void;
  removeLink: (linkId: string) => void;
  undo: () => void;
  redo: () => void;
  clearAll: () => void;
  loadDemo: () => void;
  
  // 同步
  syncToServer: () => Promise<void>;
  loadFromServer: () => Promise<void>;
}
```

### 5.4 目录结构

```
travel_agent_system/
├── prd.md                          # 本文档
├── package.json
├── next.config.js
├── tsconfig.json
├── tailwind.config.ts
├── .env.local                      # API Keys (gitignored)
├── src/
│   ├── app/
│   │   ├── layout.tsx              # 根布局 + NextAuth SessionProvider
│   │   ├── page.tsx                # 主页面入口（需认证）
│   │   ├── globals.css             # 全局样式 + Tailwind
│   │   ├── login/
│   │   │   └── page.tsx            # 登录/注册页面
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── [...nextauth]/
│   │       │   │   └── route.ts    # NextAuth.js 认证路由
│   │       │   └── register/
│   │       │       └── route.ts    # 注册 API
│   │       ├── trips/
│   │       │   ├── route.ts        # GET 列表 / POST 创建
│   │       │   └── [tripId]/
│   │       │       └── route.ts    # GET / PUT 单个行程
│   │       └── chat/
│   │           └── route.ts        # Chat API endpoint
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx       # 登录表单
│   │   │   ├── RegisterForm.tsx    # 注册表单
│   │   │   └── AuthGuard.tsx       # 客户端认证守卫组件
│   │   ├── layout/
│   │   │   ├── AppShell.tsx        # 整体布局容器
│   │   │   ├── Toolbar.tsx         # 顶部工具栏
│   │   │   └── StatusBar.tsx       # 底部状态栏
│   │   ├── chat/
│   │   │   ├── ChatPanel.tsx       # 对话面板容器
│   │   │   ├── MessageList.tsx     # 消息列表
│   │   │   ├── MessageBubble.tsx   # 单条消息气泡
│   │   │   ├── ChatInput.tsx       # 输入框
│   │   │   └── ParamCard.tsx       # 参数确认卡片
│   │   ├── timeline/
│   │   │   ├── TimelineView.tsx    # 时间线主容器（水平滚动容器）
│   │   │   ├── TimelineGrid.tsx    # 列布局背景（天分隔 + 列内时间刻度参考线）
│   │   │   ├── DayColumn.tsx       # 单天列容器（含列头 + 卡片渲染区）
│   │   │   └── CurrentTimeLine.tsx # 当前时间竖线指示
│   │   ├── cards/
│   │   │   ├── TravelCard.tsx      # 行程卡片组件
│   │   │   ├── CardAnchor.tsx      # 链接锚点（输入/输出）
│   │   │   ├── CardEditor.tsx      # 卡片内联编辑器
│   │   │   └── CreateCardFab.tsx   # 新建卡片按钮
│   │   ├── links/
│   │   │   ├── LinkLayer.tsx       # 链接 SVG 覆盖层
│   │   │   └── LinkArrow.tsx       # 单条箭头曲线
│   │   └── sidebar/
│   │       ├── EditSidebar.tsx     # 编辑侧栏容器
│   │       ├── CardDetailForm.tsx  # 卡片详情表单
│   │       └── DaySummary.tsx      # 每日花费汇总
│   ├── lib/
│   │   ├── auth.ts                  # NextAuth.js 配置 (auth.ts)
│   │   ├── db.ts                    # 数据库客户端 (Prisma / Drizzle)
│   │   ├── store.ts                 # Zustand store
│   │   ├── types.ts                # TypeScript 类型定义
│   │   ├── constants.ts            # 常量（颜色、分类等）
│   │   ├── utils/
│   │   │   ├── time.ts             # 时间计算工具
│   │   │   └── path.ts             # 贝塞尔曲线路径计算
│   │   └── agent/
│   │       ├── graph.ts            # LangGraph 图定义
│   │       ├── state.ts            # State 类型与初始值
│   │       ├── nodes/
│   │       │   ├── classifyIntent.ts
│   │       │   ├── extractParams.ts
│   │       │   ├── generatePlan.ts
│   │       │   ├── refinePlan.ts
│   │       │   └── answerQuestion.ts
│   │       └── prompts/
│   │           ├── system.ts       # System Prompt
│   │           ├── planning.ts     # 行程规划 Prompt 模板
│   │           └── refinement.ts   # 行程修改 Prompt 模板
│   └── hooks/
│       ├── useDragCard.ts          # 卡片拖拽逻辑
│       ├── useTimelineScroll.ts    # 时间线滚动同步
│       └── useAutoSave.ts          # 自动保存
└── public/
    └── icons/                      # 分类图标 SVG
```

---

## 6. 数据模型

### 6.1 User（用户）

```typescript
interface User {
  id: string;              // UUID
  email: string;           // 唯一邮箱
  passwordHash: string;    // bcrypt 哈希
  name: string | null;     // 显示名称（可选，默认取邮箱前缀）
  avatarUrl: string | null;
  createdAt: number;       // 注册时间戳
  updatedAt: number;
}
```

### 6.2 TravelCard（行程卡片）

```typescript
interface TravelCard {
  id: string;                    // UUID
  title: string;                 // 行程标题（如"参观卢浮宫"）
  category: CardCategory;        // 分类枚举
  dayIndex: number;              // 所在天索引（0-based），跨天时为起始天
  daySpan: number;               // 跨越天数（≥1）
  startHour: number;             // 开始小时（6-30，允许跨午夜）
  startMinute: number;           // 开始分钟（0 或 30）
  durationMinutes: number;       // 持续时间（分钟），最小 15
  location: string;              // 地点
  description: string;           // 描述
  cost: number;                  // 预估花费（元）
  notes: string;                 // 备注
  createdAt: number;             // 创建时间戳
  updatedAt: number;             // 更新时间戳
}

type CardCategory = 
  | 'transport'   // 交通（飞机/火车/巴士/地铁/步行）
  | 'sightseeing' // 景点
  | 'dining'      // 餐饮
  | 'accommodation' // 住宿
  | 'shopping'    // 购物
  | 'other';      // 其他
```

### 6.3 CardLink（卡片链接）

```typescript
interface CardLink {
  id: string;          // UUID
  fromCardId: string;  // 前置卡片 ID
  toCardId: string;    // 后置卡片 ID
}
```

### 6.4 ChatMessage（对话消息）

```typescript
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  type: 'text' | 'param_card' | 'plan_summary';
  metadata?: {
    extractedParams?: Partial<TripParams>;
    updatedCards?: string[];  // 被修改的卡片 ID 列表
  };
  timestamp: number;
}
```

### 6.5 TripPlan（行程计划）

```typescript
interface TripPlan {
  id: string;                 // UUID
  userId: string;             // 所属用户 ID
  title: string;
  destination: string;
  startDate: string;          // ISO date "2026-05-21"
  endDate: string;            // ISO date "2026-05-25"
  totalDays: number;          // 计算得出
  budget: number;
  cards: TravelCard[];
  links: CardLink[];
  createdAt: number;
  updatedAt: number;
}
```

### 6.6 HistorySnapshot（撤销历史）

```typescript
interface HistorySnapshot {
  cards: TravelCard[];
  links: CardLink[];
  timestamp: number;
}
```

---

## 7. API 接口设计

### 7.1 认证接口

#### POST /api/auth/register
注册新用户。

**Request:**
```json
{
  "email": "user@example.com",
  "password": "MyPass123",
  "confirmPassword": "MyPass123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "注册成功",
  "user": { "id": "uuid", "email": "user@example.com" }
}
```

**Response (409):**
```json
{
  "success": false,
  "error": "email_taken",
  "message": "该邮箱已被注册，请直接登录"
}
```

#### POST /api/auth/login (NextAuth.js 内置)
由 NextAuth.js Credentials Provider 管理，无需自定义路由。

**Credentials:**
```
email: user@example.com
password: MyPass123
```

**Response:**
- 成功：设置 `next-auth.session-token` cookie（httpOnly, secure），返回 session 对象。
- 失败：返回 `401` + 错误信息。

#### POST /api/auth/logout (NextAuth.js 内置)
清除 session cookie，返回 200。

#### GET /api/auth/session (NextAuth.js 内置)
返回当前登录用户的 session 信息：
```json
{
  "user": { "id": "uuid", "email": "user@example.com", "name": "User" },
  "expires": "2026-06-21T00:00:00.000Z"
}
```

### 7.2 行程数据接口

#### GET /api/trips
获取当前用户的所有行程计划列表。

**Response:**
```json
{
  "trips": [
    { "id": "uuid", "title": "东京之旅", "destination": "东京", "startDate": "2026-05-21", ... }
  ]
}
```

#### GET /api/trips/[tripId]
获取某个行程计划的完整数据（含 cards + links）。后端校验 tripId 属于当前用户。

#### POST /api/trips
创建新行程计划。

#### PUT /api/trips/[tripId]
更新行程计划（全量同步 cards + links）。

### 7.3 对话接口

#### POST /api/chat

对话接口，接收用户消息，经过 LangGraph Agent 处理后返回回复。

**Request:**
```json
{
  "message": "我想去东京玩5天，预算1.5万",
  "tripState": {
    "cards": [...],
    "links": [...],
    "destination": null,
    "startDate": null,
    "endDate": null,
    "budget": null
  },
  "conversationId": "conv_abc123"
}
```

**Response (SSE 流式):**
```
data: {"type": "text", "content": "好的，我来帮你规划..."}
data: {"type": "params_extracted", "params": {"destination": "东京", ...}}
data: {"type": "plan_start", "totalDays": 5}
data: {"type": "card", "card": {...}}
data: {"type": "link", "link": {...}}
data: {"type": "plan_complete", "summary": "..."}
data: {"type": "done"}
```

### 7.4 通信模式

- 所有 `/api/*` 路由（除 `/api/auth/*` 外）均由 NextAuth.js Middleware 保护，需携带有效 session cookie。
- 对话生成使用 **SSE (Server-Sent Events)** 流式传输。
- 前端手动编辑（拖拽、创建、删除、链接）先更新 Zustand store（本地乐观更新），再通过 `PUT /api/trips/[tripId]` 同步到服务端（debounce 2s）。
- 手动编辑后的完整状态在下次对话请求时携带给后端，确保 LLM 感知最新行程。

---

## 8. 核心交互流程

### 8.1 首次访问流程（含认证）

```
用户打开页面
  │
  ├→ 检测无有效登录态 (session)
  │     └→ 重定向到 /login
  │           ├→ 有账号 → 输入凭据登录
  │           │     └→ 成功 → 跳转主页 / → 加载用户行程列表
  │           └→ 无账号 → 切换到注册 Tab
  │                 └→ 填写信息注册 → 自动登录 → 跳转主页 /
  │
  └→ 检测有有效登录态
        └→ 直接进入主界面
              ├→ 有历史行程 → 加载行程列表，选择或新建
              └→ 无历史行程 → 显示欢迎页：简短说明 + 对话面板已展开
```

### 8.2 对话规划流程

```
用户输入: "5月21日去东京，玩5天，预算1.5万，喜欢美食和文化"
  │
  ▼
LangGraph: classify_intent → "planning"
  │
  ▼
LangGraph: extract_params
  → { destination: "东京", startDate: "2026-05-21", duration: 5, budget: 15000, preferences: ["美食", "文化"] }
  │
  ▼
AI 回复: "好的，我确认一下：
  - 目的地：东京
  - 日期：5月21日-5月25日（5天4晚）
  - 预算：¥15,000
  - 偏好：美食、文化
  确认无误的话，我马上开始规划！"
  │
  ▼
用户: "确认"
  │
  ▼
LangGraph: generate_plan
  │
  ├→ 调用 LLM 生成结构化行程数据
  │     → [{day: 0, time: "08:00", title: "抵达东京", ...}, ...]
  │     → [{from: "card_1", to: "card_2"}, ...]
  │
  ▼
前端: 流式接收 cards + links
  │
  ├→ 逐张渲染卡片到时间线
  ├→ 渲染链接箭头
  └→ AI 回复: "已为你规划好5天行程，共18个行程点，总花费约¥13,200，
              在预算内。你可以在时间线中自由调整！"
```

### 8.3 手动编辑流程

```
拖拽移动（改天/改时间）:
  用户拖拽卡片 → onDragEnd → 计算新 dayIndex 和列内水平偏移
    → 反算 startHour / startMinute → 更新 Zustand store → 重渲染卡片 → 推入 history stack

拖拽调整时长（改起止时间）:
  用户拖拽卡片左边缘 → onResizeStart → 计算新 startHour / startMinute
  用户拖拽卡片右边缘 → onResizeEnd → 计算新 endHour / endMinute（即新 durationMinutes）
    → 更新 store → 卡片宽度实时变化 → 推入 history stack

创建链接:
  用户从卡片 A 输出锚点拖拽 → LinkLayer 检测 drop 目标为卡片 B 的输入锚点
    → addLink(A.id, B.id) → 渲染箭头

新建卡片:
  在列内空白区域双击 → 根据水平点击位置反算时间
    → addCard({dayIndex, startHour, startMinute, ...defaults}) → 打开编辑侧栏

删除:
  选中 + Delete → deleteCard(id) → 移除关联 links
```

### 8.4 对话修改流程

```
用户输入: "把第二天下午的浅草寺换到第三天上午"
  │
  ▼
LangGraph: classify_intent → "refinement"
  │
  ▼
LangGraph: refine_plan
  输入: 当前完整行程 + 修改指令
  输出: {
    updates: [{cardId: "card_5", dayIndex: 2, startHour: 9, startMinute: 0}],
    explanation: "已将浅草寺调整为第三天 09:00-11:30"
  }
  │
  ▼
前端: 批量 updateCard → 视图刷新 → AI 回复变更说明
```

### 8.5 对话上下文同步（反向）

```
用户手动拖拽修改行程后，再发送对话:
  │
  ▼
前端: 将当前完整 tripState（cards + links）作为请求上下文发送
  │
  ▼
后端: LLM 基于最新行程状态理解上下文，而非仅依赖对话历史
  │
  ▼
示例:
  用户手动将"东京塔"从 Day2 拖到 Day3
  然后对话: "帮我在东京塔之后加一个晚餐"
  → LLM 知道东京塔现在在 Day3，在 Day3 东京塔之后添加晚餐卡片
```

---

## 9. 非功能性需求

### 9.1 性能
- 首次内容绘制 (FCP) < 1.5s（Next.js SSR）
- 卡片拖拽帧率 ≥ 60fps（使用 `transform` 而非 `left/width` 直接操作 DOM）
- LLM 流式响应首 token 延迟 < 3s
- 支持至少 14 天行程、100 张卡片不卡顿（水平虚拟滚动可后期添加）

### 9.2 可用性
- 所有拖拽操作提供视觉反馈（半透明预览、对齐线、吸附效果）
- 错误状态展示友好提示（LLM 调用失败、网络异常等）
- 键盘快捷键完善（见下表）

| 快捷键 | 功能 |
|--------|------|
| Ctrl+Z | 撤销 |
| Ctrl+Y | 重做 |
| Delete / Backspace | 删除选中卡片/链接 |
| Escape | 取消选中 / 关闭侧栏 |
| Ctrl+N | 新建卡片 |
| Arrow Keys | 微调控选中卡片位置（±15分钟），改变卡片水平偏移 |

### 9.3 代码质量
- TypeScript strict mode
- ESLint + Prettier
- 组件单元测试（Vitest + React Testing Library）覆盖率 ≥ 60%
- E2E 测试（Playwright）覆盖核心流程

### 9.4 安全
- API Key 仅存储在服务端环境变量（`.env.local`），不暴露到前端。
- 密码使用 bcrypt（salt rounds ≥ 10）哈希存储，永不存明文。
- Session token 使用 httpOnly、Secure、SameSite=Lax cookie。
- 所有认证相关 API 使用 rate limiting（5 次/分钟/IP）。
- CSRF 防护由 NextAuth.js 内置处理。
- 用户输入做基本清洗，防止 prompt injection（Demo 阶段不做深度防护）。
- API 路由层校验数据归属（userId），防止越权访问他人数据。

---

## 10. 技术选型

| 层级 | 技术 | 理由 |
|------|------|------|
| 框架 | Next.js 14 (App Router) | SSR/SSG 支持，Server Actions，Route Handlers |
| 语言 | TypeScript (strict) | 类型安全 |
| 样式 | Tailwind CSS + shadcn/ui | 快速开发，组件可定制 |
| 状态管理 | Zustand | 轻量、TypeScript 友好、无 boilerplate |
| 拖拽 | @dnd-kit/core + @dnd-kit/sortable | 现代化、高性能、可定制 |
| 认证 | NextAuth.js (Auth.js v5) | 与 Next.js 深度集成，Credentials + JWT 策略，内置 CSRF/Session 管理 |
| 数据库 | PostgreSQL (生产) / SQLite (开发) | 关系型，适合结构化行程数据 |
| ORM | Prisma | TypeScript 原生支持，Migration 管理，类型安全查询 |
| AI Agent 框架 | LangGraph (TypeScript) | 有状态多步推理、可观测、与 Next.js 兼容 |
| LLM | OpenAI GPT-4o / Anthropic Claude 3.5 Sonnet | 高质量结构化输出 |
| AI SDK | Vercel AI SDK (`ai` + `@ai-sdk/openai`) | 流式响应、与 Next.js 深度集成 |
| 结构化输出 | Zod + `zod-to-json-schema` | 确保 LLM 输出符合数据模型 |
| 密码哈希 | bcryptjs | 纯 JS 实现，无需 native 编译 |
| SVG 箭头 | 纯 SVG 路径计算（二次/三次贝塞尔曲线） | 无需额外依赖 |
| 测试 | Vitest + React Testing Library + Playwright | 单元 + 组件 + E2E |

---

## 11. 里程碑与交付计划

### Phase 0: 用户认证与数据库（预计 2-3 天）

- [ ] 配置 NextAuth.js (Credentials Provider + JWT strategy)
- [ ] 实现注册 API (`/api/auth/register`)
- [ ] 搭建数据库（SQLite 开发环境 + Prisma schema）
- [ ] 实现 User 模型及 CRUD
- [ ] 实现登录/注册页面 UI（LoginForm + RegisterForm + Tab 切换）
- [ ] 实现 Middleware 路由保护（认证守卫）
- [ ] 实现登出功能 + 用户菜单

### Phase 1: 基础框架搭建（预计 2-3 天）

- [x] 初始化 Next.js 项目，配置 TypeScript、Tailwind、ESLint
- [ ] 搭建 Prisma schema + 数据库 Migration
- [ ] 搭建项目目录结构
- [ ] 实现 AppShell 布局（工具栏 + 对话区 + 时间线区 + 侧栏）
- [ ] 实现 Zustand store 基础结构 + 类型定义
- [ ] 实现服务端数据同步（Zustand ↔ API）
- [ ] 加载 Demo 数据功能
- [ ] Next.js Middleware 路由保护

### Phase 2: 对话面板（预计 2-3 天）

- [ ] ChatPanel + MessageList + MessageBubble + ChatInput 组件
- [ ] LangGraph Agent 后端集成（意图分类 + 参数提取 + 行程生成）
- [ ] SSE 流式响应
- [ ] ParamCard 参数确认交互
- [ ] 对话生成行程 → store 同步

### Phase 3: 时间线视图（预计 4-5 天）

- [ ] TimelineView + TimelineGrid + DayColumn 基础布局
- [ ] TimeLabels 时间标签 + DayHeaders 日期列头
- [ ] TravelCard 卡片渲染（位置/高度/颜色/锚点）
- [ ] 卡片拖拽移动（dnd-kit 集成）
- [ ] 卡片底部拖拽调整时长
- [ ] 卡片跨天渲染逻辑
- [ ] 当天/当前时间指示线
- [ ] 导航与滚动（回到今天、水平滚动同步）

### Phase 4: 链接与编辑（预计 3-4 天）

- [ ] LinkLayer + LinkArrow SVG 箭头渲染
- [ ] 锚点拖拽建立链接
- [ ] 链接选中 / 删除
- [ ] EditSidebar 侧栏 + CardDetailForm 表单
- [ ] 新建卡片（双击空白 / 工具栏按钮 / 模板拖入）
- [ ] 删除卡片及关联链接
- [ ] 内联编辑（双击标题）

### Phase 5: 撤销/重做 + 对话修改（预计 2 天）

- [ ] History stack 实现（undo/redo）
- [ ] 对话修改行程（refine 流程）
- [ ] 手动编辑 → 对话上下文同步
- [ ] 每日花费汇总显示

### Phase 6: 打磨与测试（预计 2-3 天）

- [ ] 键盘快捷键
- [ ] 动画与过渡效果
- [ ] 错误处理与加载状态
- [ ] 单元测试（核心逻辑 + 组件）
- [ ] E2E 测试（核心流程）
- [ ] 性能优化（useMemo/useCallback/虚拟滚动评估）

**总计预估**: 17-23 人天

---

## 12. 风险与假设

### 风险

| 风险 | 影响 | 缓解策略 |
|------|------|----------|
| LLM 结构化输出不稳定（JSON 格式错误） | 行程无法正确渲染 | 使用 Zod schema + retry 机制；加 fallback parser |
| LLM 生成的行程时间冲突 | 卡片重叠，用户体验差 | 前端渲染时检测冲突并标记；要求 LLM 在 prompt 中避免冲突 |
| 拖拽性能在大量卡片时下降 | 拖拽卡顿 | 使用 React.memo + useMemo；后期加入虚拟滚动 |
| LangGraph JS 版本功能不完整 | 架构需要调整 | 确认 LangGraph JS SDK 版本与功能；备选方案为纯 AI SDK 实现 |
| 卡片跨天拖拽交互复杂 | 开发时间超预期 | 先实现单天拖拽，跨天拖拽以"自动拆分卡片"方式降级处理 |
| 数据库/ORM 选型学习成本 | Phase 0 延期 | 使用 SQLite + Prisma（开发体验最优）；如需快速原型也可以先用内存存储 + JSON 文件过渡 |

### 假设

1. **LLM API 可用**：假设开发期间 OpenAI / Anthropic API 稳定可用。
2. **数据库可用**：假设开发环境 SQLite 和生产环境 PostgreSQL 均可正常运行。
3. **桌面端浏览器**：支持 Chrome / Edge / Safari 最新两个版本。
4. **中文环境**：系统 prompt 和 LLM 输出均使用中文。
5. **行程时间粒度**：最小颗粒度为 30 分钟（即只支持整点和半点）。
6. **卡片跨天**：一张卡片的跨天行程在 Day 边界处展示为连续卡片，不会在视觉上断裂。
7. **单用户并发**：不考虑同一用户多 Tab 同时编辑冲突（Demo 阶段）。

---

## 附录 A: 卡片分类颜色映射

| 分类 | 颜色 | Tailwind Class | Hex |
|------|------|----------------|-----|
| 交通 transport | 蓝色 | `bg-blue-100 border-blue-400 text-blue-800` | `#60A5FA` |
| 景点 sightseeing | 绿色 | `bg-green-100 border-green-400 text-green-800` | `#34D399` |
| 餐饮 dining | 橙色 | `bg-orange-100 border-orange-400 text-orange-800` | `#FB923C` |
| 住宿 accommodation | 紫色 | `bg-purple-100 border-purple-400 text-purple-800` | `#A78BFA` |
| 购物 shopping | 粉色 | `bg-pink-100 border-pink-400 text-pink-800` | `#F472B6` |
| 其他 other | 灰色 | `bg-gray-100 border-gray-400 text-gray-800` | `#9CA3AF` |

## 附录 B: 行程生成 Prompt 模板（参考）

```
你是一个专业的旅行规划师。请根据以下信息生成一份详细的旅行计划：

目的地：{destination}
日期：{startDate} 至 {endDate}（共 {totalDays} 天）
预算：¥{budget}
偏好：{preferences}

要求：
1. 每天安排 3-5 个行程点，包含交通、景点、餐饮、住宿
2. 合理分配时间，避免行程过密或过松
3. 行程点之间合理安排交通时间
4. 总花费控制在预算的 80-90%
5. 每个行程点必须包含：标题、开始时间、持续时间（分钟）、分类、地点、简短描述、预估花费
6. 输出严格符合 JSON Schema：
   {
     "cards": [...],
     "links": [...]
   }
```

图片背景
导出功能

