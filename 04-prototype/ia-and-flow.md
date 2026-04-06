# 信息架构与流程图 (IA and Flow)

## 1. 信息架构

### 1.1 插件整体结构

```
Prototype Review Tool
├── Popup (插件图标点击后)
│   ├── 模式切换开关
│   │   ├── 浏览模式（默认）
│   │   └── 编辑模式
│   ├── 数据管理
│   │   ├── 导出数据
│   │   └── 导入数据
│   ├── 统计信息
│   │   ├── 评论数量
│   │   └── 修改数量
│   └── 设置（可选）
│       ├── 快捷键设置
│       └── 关于
│
├── Content Script (注入到页面)
│   ├── 评论功能模块
│   │   ├── 选中检测器
│   │   ├── 评论输入框
│   │   ├── 评论标记渲染
│   │   └── 评论展示气泡
│   ├── 编辑功能模块
│   │   ├── 编辑模式管理器
│   │   ├── 元素高亮器
│   │   ├── 文本编辑器
│   │   └── 删除功能
│   └── 数据管理模块
│       ├── 本地存储适配器
│       ├── 数据序列化
│       └── 导入/导出处理器
│
└── Background Service Worker
    ├── 消息路由
    └── 扩展生命周期管理
```

### 1.2 数据模型关系

```
PageData (页面数据)
├── pageUrl (string) - 页面标识
├── comments (Comment[]) - 评论列表
│   └── Comment
│       ├── id
│       ├── selector
│       ├── elementDescription
│       ├── content
│       ├── position
│       └── timestamps
└── modifications (Modification[]) - 修改列表
    └── Modification
        ├── id
        ├── selector
        ├── originalContent
        ├── newContent
        ├── type
        └── timestamps
```

---

## 2. 用户流程图

### 2.1 评论功能流程

```mermaid
flowchart TD
    A[用户在页面上选中文字] --> B{选中内容有效？}
    B -->|是 | C[显示评论输入框]
    B -->|否 | D[无操作]
    
    C --> E[用户输入评论]
    E --> F{用户操作}
    F -->|点击保存 | G[保存评论到 Storage]
    F -->|点击取消 | H[关闭输入框]
    F -->|点击外部 | H
    
    G --> I[在选中位置显示评论标记]
    I --> J[流程结束]
    
    K[用户悬停在评论标记上] --> L[显示评论气泡]
    L --> M{用户操作}
    M -->|点击删除 | N[确认删除]
    N -->|确认 | O[从 Storage 删除评论]
    N -->|取消 | P[取消删除]
    O --> Q[移除评论标记]
    
    M -->|点击外部 | R[隐藏气泡]
```

### 2.2 编辑功能流程

```mermaid
flowchart TD
    A[用户点击插件图标] --> B[打开 Popup]
    B --> C{当前模式}
    C -->|浏览模式 | D[点击切换到编辑模式]
    C -->|编辑模式 | E[点击切换到浏览模式]
    
    D --> F[页面进入编辑模式]
    F --> G[所有文本元素悬停高亮]
    G --> H[用户点击元素]
    
    H --> I[元素进入编辑状态]
    I --> J[用户修改文字]
    J --> K{用户操作}
    K -->|按 Enter | L[保存修改]
    K -->|点击外部 | L
    K -->|按 Esc | M[取消修改]
    
    L --> N[保存到 Storage]
    N --> O[更新页面显示]
    
    H --> P{悬停时点击删除按钮}
    P -->|是 | Q[确认删除元素]
    Q -->|确认 | R[隐藏元素，显示占位标记]
    R --> S[保存到 Storage]
```

### 2.3 数据导入/导出流程

```mermaid
flowchart TD
    A[用户点击插件图标] --> B[打开 Popup]
    B --> C{用户选择}
    
    C -->|导出数据 | D[点击导出按钮]
    D --> E[从 Storage 读取数据]
    E --> F[生成 JSON 文件]
    F --> G[触发浏览器下载]
    G --> H[导出完成]
    
    C -->|导入数据 | I[点击导入按钮]
    I --> J[打开文件选择器]
    J --> K[用户选择 JSON 文件]
    K --> L[读取并解析文件]
    L --> M{格式正确？}
    M -->|否 | N[显示错误提示]
    M -->|是 | O{是否覆盖现有数据？}
    
    O -->|是 | P[清空现有数据]
    O -->|否 | Q[合并数据]
    
    P --> R[写入 Storage]
    Q --> R
    R --> S[刷新页面或重新渲染]
    S --> T[导入完成]
```

---

## 3. 页面状态图

```mermaid
stateDiagram-v2
    [*] --> 未激活
    
    未激活 --> 浏览模式：启用插件
    浏览模式 --> 未激活：禁用插件
    
    浏览模式 --> 选中状态：用户选中文字
    选中状态 --> 浏览模式：保存/取消评论
    
    浏览模式 --> 编辑模式：切换模式
    编辑模式 --> 浏览模式：切换模式
    
    编辑模式 --> 编辑中：点击元素
    编辑中 --> 编辑模式：保存/取消修改
    
    编辑模式 --> 删除确认：点击删除按钮
    删除确认 --> 编辑模式：确认/取消删除
```

---

## 4. 组件交互序列图

### 4.1 添加评论序列

```mermaid
sequenceDiagram
    participant User
    participant ContentScript
    participant Storage
    participant DOM
    
    User->>ContentScript: 选中文字
    ContentScript->>ContentScript: 检测选中内容
    ContentScript->>DOM: 创建评论输入框
    DOM-->>User: 显示输入框
    
    User->>ContentScript: 输入评论并保存
    ContentScript->>ContentScript: 生成评论对象
    ContentScript->>Storage: 保存评论
    Storage-->>ContentScript: 保存成功
    
    ContentScript->>DOM: 渲染评论标记
    DOM-->>User: 显示高亮标记
```

### 4.2 编辑文字序列

```mermaid
sequenceDiagram
    participant User
    participant Popup
    participant ContentScript
    participant Storage
    participant DOM
    
    User->>Popup: 点击插件图标
    Popup->>ContentScript: 发送切换模式消息
    ContentScript->>DOM: 应用编辑模式样式
    
    User->>ContentScript: 点击文字元素
    ContentScript->>DOM: 设置 contenteditable
    DOM-->>User: 显示编辑光标
    
    User->>ContentScript: 修改文字并按 Enter
    ContentScript->>ContentScript: 生成修改对象
    ContentScript->>Storage: 保存修改
    Storage-->>ContentScript: 保存成功
    
    ContentScript->>DOM: 更新元素内容
    DOM-->>User: 显示修改后内容
```

---

## 5. 文件结构

```
prototype-review-tool/
├── manifest.json                 # 扩展清单文件
├── README.md                     # 使用说明
├── icons/
│   ├── icon16.png               # 16x16 图标
│   ├── icon48.png               # 48x48 图标
│   └── icon128.png              # 128x128 图标
├── popup/
│   ├── popup.html               # Popup 页面
│   ├── popup.css                # Popup 样式
│   └── popup.js                 # Popup 逻辑
├── content/
│   ├── content.js               # Content Script 主入口
│   ├── comment/
│   │   ├── comment-manager.js   # 评论管理器
│   │   ├── comment-input.js     # 评论输入框
│   │   ├── comment-marker.js    # 评论标记
│   │   └── comment-bubble.js    # 评论气泡
│   ├── editor/
│   │   ├── editor-manager.js    # 编辑器管理器
│   │   ├── element-highlighter.js # 元素高亮
│   │   ├── text-editor.js       # 文本编辑器
│   │   └── element-deleter.js   # 元素删除
│   └── utils/
│       ├── selector-generator.js # 选择器生成
│       ├── storage-adapter.js    # 存储适配器
│       └── import-export.js      # 导入导出
├── background/
│   └── background.js            # Background Service Worker
└── styles/
    ├── shared.css               # 共享样式
    └── variables.css            # CSS 变量
```

---

## 6. 关键交互细节

### 6.1 评论输入框位置计算

```javascript
// 输入框应出现在选中区域的右上方
function calculateInputBoxPosition(selection) {
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  
  return {
    top: rect.top - 10,  // 上方 10px
    left: rect.right,    // 右侧对齐
    priority: 'above'    // 优先显示在上方
  };
}
```

### 6.2 评论标记样式

```css
.prt-comment-marker {
  background-color: rgba(255, 215, 0, 0.3);  /* 淡黄色高亮 */
  border-bottom: 2px solid #FFD700;          /* 金色下划线 */
  cursor: pointer;
  position: relative;
}

.prt-comment-marker::after {
  content: '💬';
  position: absolute;
  top: -10px;
  right: -10px;
  font-size: 12px;
}
```

### 6.3 编辑模式高亮

```css
.prt-editable:hover {
  outline: 2px solid #2196F3;  /* 蓝色边框 */
  outline-offset: 2px;
  cursor: text;
}

.prt-editable.prt-editing {
  outline: 2px solid #4CAF50;  /* 绿色边框（编辑中） */
  background-color: rgba(76, 175, 80, 0.1);
}
```

### 6.4 删除占位标记

```css
.prt-deleted-placeholder {
  display: inline-block;
  background-color: #f5f5f5;
  border: 2px dashed #999;
  padding: 8px 12px;
  color: #666;
  font-size: 12px;
}

.prt-deleted-placeholder::before {
  content: '🗑️ 已删除：';
}
```

---

## 7. 消息传递架构

```
┌─────────────┐
│   Popup     │
│  (popup.js) │
└──────┬──────┘
       │ chrome.runtime.sendMessage
       ▼
┌─────────────────────┐
│  Background Worker  │
│  (background.js)    │
└──────┬──────────────┘
       │ chrome.tabs.sendMessage
       ▼
┌─────────────────────┐
│  Content Script     │
│  (content.js)       │
└─────────────────────┘
```

### 消息类型定义

```javascript
// Popup → Background
{ type: 'TOGGLE_MODE', mode: 'edit' | 'view' }
{ type: 'EXPORT_DATA' }
{ type: 'IMPORT_DATA', data: {...} }

// Background → Content
{ type: 'TOGGLE_MODE', mode: 'edit' | 'view' }
{ type: 'LOAD_DATA', data: {...} }

// Content → Background
{ type: 'DATA_UPDATED', pageUrl, data: {...} }
{ type: 'REQUEST_DATA', pageUrl }

// Content → Popup (通过 Background 转发)
{ type: 'UPDATE_STATS', comments: n, modifications: m }
```

---
*创建时间：2026-04-06*  
*版本：v1.0*
