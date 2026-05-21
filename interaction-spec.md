# 交互规格说明 — 时间线视图核心算法

> 补充 PRD v1.2 中三个模糊点：跨天拖拽吸附、卡片堆叠、链接箭头渲染。
> 每个决策均来自用户确认，作为开发实现的权威参考。

---

## 目录

1. [跨天拖拽吸附](#1-跨天拖拽吸附)
2. [卡片堆叠算法](#2-卡片堆叠算法)
3. [链接箭头渲染](#3-链接箭头渲染)

---

## 1. 跨天拖拽吸附

### 1.1 触发跨天（单天 → 跨天）

**阈值**：拖拽卡片右边缘进入相邻列的宽度 ≥ 20% 时，触发跨天。

```
Day 1 列 (280px)           Day 2 列 (280px)
┌────────────────────┬────────────────────┐
│  ┌──────────┐      │                    │
│  │ 浅草寺    ├──────┤ ← 右边缘拖到 20%  │
│  │ 09:00     │██████│    位置 (56px)    │  ← 触发跨天！
│  └──────────┘      │                    │
└────────────────────┴────────────────────┘
```

**计算逻辑**：

```typescript
function shouldCrossDay(
  cardRightEdgeX: number,   // 右边缘当前 X 坐标（相对时间线视图）
  currentDayRightEdge: number // 当前列右边界 X 坐标
): boolean {
  const adjacentColX = currentDayRightEdge + 1;     // 下一列左边界
  const adjacentColWidth = 280;                       // 列宽
  const threshold = adjacentColWidth * 0.2;           // 56px
  return cardRightEdgeX >= adjacentColX + threshold;
}
```

**触发后行为**：
1. 卡片 `daySpan` 从 1 更新为 2，渲染为跨两列。
2. 右边缘吸附到其在 Day 2 列内的比例位置对应的时间点。
3. 卡片的 `endHour` / `endMinute` 按 Day 2 时间轴比例反算：
   - 若右边缘在 Day 2 列的 20% 位置 → Day 2 的 06:00 + (20% × 20h) = 06:00 + 4h = **10:00**
   - 卡片时间段变为 "Day1 09:00 — Day2 10:00"

### 1.2 收缩回单天（跨天 → 单天）

**滞后规则**：右边缘必须完全拖回原列内部（X < 原列右边界）才收缩。

```
已跨天状态：                    拖回到 Day 1 列内：
Day 1         Day 2            Day 1         Day 2
┌──────────┬──────────┐      ┌──────────┬──────────┐
│ ┌────────┴──┐       │      │ ┌──────┐ │          │
│ │ 浅草寺     │       │  →   │ │浅草寺│ │          │  ← 收缩！
│ │           │       │      │ └──────┘ │          │
│ └───────────┘       │      └──────────┴──────────┘
└─────────────────────┘
```

```typescript
function shouldRevertToSingleDay(
  cardRightEdgeX: number,
  originalDayRightEdge: number // 出发列（Day 1）的右边界
): boolean {
  // 必须完全回到原列内部
  return cardRightEdgeX <= originalDayRightEdge;
}
```

**设计理由**：避免在 20% 阈值附近来回抖动。进入用阈值（20%），退出用硬边界（0%），形成滞后区间 [0%, 20%)，在此区间内保持当前状态不变。

### 1.3 吸附时间粒度

拖拽边缘时吸附到 **30 分钟刻度**。计算方式：将 X 坐标映射到时间后，四舍五入到最近的 30 分钟。

```typescript
function snapTo30Min(minutes: number): number {
  return Math.round(minutes / 30) * 30;
}
```

---

## 2. 卡片堆叠算法

### 2.1 核心概念

- **基线（Row 0）**：时间不重合的卡片默认在此行。
- **行（Row N）**：时间重合导致的额外行。
- **列内总行数**：该列内所有卡片竖向堆叠的总行数（= 列内最大重叠深度）。

### 2.2 算法概述：贪心图着色

问题可建模为**区间图的着色问题**：
- 顶点 = 卡片
- 边 = 两张卡片时间重叠
- 颜色 = 行号（0, 1, 2, ...）
- 目标 = 用最少颜色完成着色

由于旅行行程的区间图是**弦图**，贪心算法（按开始时间排序后依次分配最小可用颜色）可得到最优解。

### 2.3 算法伪代码

```
输入：列内所有卡片列表 cards[]
输出：每张卡片的行号 rowIndex

步骤：
1. 将 cards 按 startTime 升序排序。
   若 startTime 相同 → 按优先级排序（交通 > 住宿 > 景点 > 餐饮 > 购物 > 其他）
   若优先级也相同 → 按 durationMinutes 升序（短的在上面）

2. 维护一个优先队列 activeRows，存储当前仍在进行的卡片及其行号。
   队列按 endTime 升序（最早结束的在前）。

3. 维护一个最小可用行号的集合 availableRows，初始包含 0。

4. 遍历排序后的每张卡片 C：
   a. 从 activeRows 中移除所有 endTime <= C.startTime 的卡片，
      将它们占用的行号归还到 availableRows。
   b. 从 availableRows 中取出最小的行号，分配给 C。
   c. 将 C 及其行号加入 activeRows。
   d. 遍历 activeRows 中所有卡片，记录 C 与哪些卡片重叠（用于后续居中对齐计算）。

5. 最大行号 + 1 = 该列总行数（即列的高度由行数 × 单行高度决定）。
```

### 2.4 场景示例

#### 场景 A：包覆（小卡在大卡内部）

```
A: 景点  09:00-11:00 (2h)
B: 餐饮  10:00-10:30 (30m)

时间轴：
09:00   10:00   11:00
├───────┼───────┤
│ A A A A A A A A │  ← Row 0（基线）
│       │ B │     │  ← Row 1（重叠行）

B 在 Row 1，水平居中于 A 的重叠区域：
  B.left = A.left + (B.startTime - A.startTime) / A.duration * A.width
  B.width = B.duration / A.duration * A.width  ← 保持与 A 相同的时间比例尺
```

居中对齐情况下：
```typescript
function positionContainedCard(
  parent: Card,    // A: 09:00-11:00
  child: Card      // B: 10:00-10:30
): { left: number, width: number } {
  // B 的时间段在 A 内部 → 保持与 A 相同的时间比例尺
  const scale = parent.width / parent.durationMinutes;
  const left = parent.left + (child.startMinutes - parent.startMinutes) * scale;
  const width = child.durationMinutes * scale;
  return { left, width };
}
```

#### 场景 B：链式重叠（2 行即可）

```
A: 09:00-11:00   B: 10:00-12:00   C: 11:00-13:00

时间轴：
09:00   10:00   11:00   12:00   13:00
├───────┼───────┼───────┼───────┤
│ A A A A A A A │               │  ← Row 0
│       │ B B B B B B B B B B B │  ← Row 1
│               │ C C C C C C C │  ← Row 0（与 A 不重叠，复用行 0）

重叠矩阵：
    A   B   C
A   -   Y   N   (A-B 重叠，A-C 不重叠)
B   Y   -   Y   (B-C 重叠)
C   N   Y   -

着色结果：A=0, B=1, C=0  →  2 行
```

#### 场景 C：完全重叠 + 同优先级

```
C: 景点  10:00-11:30 (90m)
D: 景点  10:00-11:30 (90m)

按规则：startTime 相同 → 按 durationMinutes 升序 → 两者相同 →
按卡片 ID 字典序（确定性） → C(ID_a) 在上

结果：
  C: Row 0  (ID_a < ID_b)
  D: Row 1
```

### 2.5 堆叠的行高

每行的高度固定为 **卡片默认高度（48px）+ 行间距（8px）= 56px**。

列的总高度由该列的行数决定：
```
列高度 = max(最小列高度 200px, 总行数 × 56px)
```

---

## 3. 链接箭头渲染

### 3.1 路径类型：贝塞尔曲线

所有链接箭头使用三次贝塞尔曲线（Cubic Bezier）从源卡片锚点连接到目标卡片锚点。

### 3.2 锚点坐标

每张卡片有 4 个锚点位置：

```
        ┌──────────────┐
  (in) ←│   Travel     │→ (out)
        │   Card       │
        └──────────────┘
```

- **输出锚点（source）**：卡片右边缘中点
- **输入锚点（target）**：卡片左边缘中点

```typescript
interface AnchorPoint {
  x: number;
  y: number;
}

function getOutputAnchor(card: Card): AnchorPoint {
  return {
    x: card.left + card.width,           // 右边缘
    y: card.top + card.height / 2,       // 垂直中点
  };
}

function getInputAnchor(card: Card): AnchorPoint {
  return {
    x: card.left,                         // 左边缘
    y: card.top + card.height / 2,       // 垂直中点
  };
}
```

### 3.3 贝塞尔控制点计算

源卡片到目标卡片的 Bezier 路径由起点 P0、终点 P3、两个控制点 P1、P2 定义：

```
P0 (源输出锚点)
 │
 │  P1 (控制点1 = P0 向右偏移)
 │    ╲
 │      ╲____  P2 (控制点2 = P3 向左偏移)
 │            ╲
 │             P3 (目标输入锚点)
```

**基础偏移量**：`baseOffset = |P3.x - P0.x| * 0.4` （水平距离的 40%）

```typescript
function computeControlPoints(
  source: AnchorPoint,
  target: AnchorPoint,
  verticalShift: number = 0  // 多箭头避让偏移
): { p1: Point, p2: Point } {
  const dx = Math.abs(target.x - source.x);
  const baseOffset = dx * 0.4;

  return {
    p1: { x: source.x + baseOffset, y: source.y + verticalShift },
    p2: { x: target.x - baseOffset, y: target.y + verticalShift },
  };
}
```

### 3.4 多箭头避让：垂直偏移

当同一列内存在多条链接箭头时，为每条箭头分配不同的垂直偏移量，使路径错开。

**偏移量计算**：

```typescript
function computeVerticalShifts(links: Link[]): Map<string, number> {
  // 1. 将链接按出发时间（fromCard.startTime）排序
  const sorted = links.sort((a, b) => 
    getCard(a.fromCardId).startMinutes - getCard(b.fromCardId).startMinutes
  );

  // 2. 为每条链接分配交替的正负偏移
  const shifts = new Map<string, number>();
  const step = 16; // px，每条箭头偏移 16px

  sorted.forEach((link, index) => {
    // 交替：0, +16, -16, +32, -32, ...
    const direction = index % 2 === 0 ? 1 : -1;
    const magnitude = Math.ceil(index / 2) * step;
    shifts.set(link.id, direction * magnitude);
  });

  return shifts;
}
```

效果：
```
箭头 #1: verticalShift = 0      ← 基准线
箭头 #2: verticalShift = +16    ← 向上偏移 16px
箭头 #3: verticalShift = -16    ← 向下偏移 16px
箭头 #4: verticalShift = +32    ← 向上偏移 32px
...
```

### 3.5 选区与删除

- **单击箭头路径**：选中该链接，线条加粗，颜色加深。同时右侧编辑侧栏可显示链接来源/目标信息。
- **Delete 键**：删除选中链接。
- **Hover 箭头**：线条加粗至 3px，提示可交互。

---

## 附录：开发实现顺序建议

以上三个算法之间存在依赖关系：

```
          ┌─────────────┐
          │ 堆叠算法      │  ← 先实现（决定卡片位置）
          │ (Section 2)  │
          └──────┬──────┘
                 │ 依赖卡片位置信息
    ┌────────────┼────────────┐
    │            │            │
┌───┴──────┐ ┌───┴──────┐    │
│ 跨天吸附  │ │ 锚点坐标  │    │
│(Section1)│ │(Section3) │    │
└──────────┘ └──────────┘    │
                             │
               ┌─────────────┴──────┐
               │ 箭头渲染 (Section3) │  ← 最后实现（依赖锚点坐标）
               └────────────────────┘
```

建议顺序：**堆叠算法 → 跨天吸附 → 箭头渲染**。
