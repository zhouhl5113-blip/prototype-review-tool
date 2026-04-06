# 组件映射图 (Component Map)

## 1. 组件总览

```
┌─────────────────────────────────────────────────────────────┐
│                     Prototype Review Tool                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Popup      │  │  Background  │  │   Content    │      │
│  │  (UI Layer)  │  │   (Router)   │  │  (Business)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                   │                   │            │
│         │  chrome.runtime   │  chrome.tabs      │            │
│         │  .sendMessage     │  .sendMessage     │            │
│         ▼                   ▼                   ▼            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  popup.js    │◄─┤  background  │─►│  content.js  │      │
│  │              │  │    .js       │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                   │                   │            │
│         │                   │         ┌─────────┴─────────┐ │
│         │                   │         │                   │ │
│         │                   │    ┌────▼────┐      ┌──────▼──────┐
│         │                   │    │ Comment │      │   Editor    │
│         │                   │    │ Module  │      │   Module    │
│         │                   │    └─────────┘      └─────────────┘
│         │                   │         │                   │
│         │                   │    ┌────▼────┐      ┌──────▼──────┐
│         │                   │    │ Storage │      │    Utils    │
│         │                   │    │ Adapter │      │   Module    │
│         │                   │    └─────────┘      └─────────────┘
│         │                   │
│  ┌──────▼──────┐           │
│  │  UI Components       │
│  │  - Mode Toggle       │
│  │  - Export/Import     │
│  │  - Stats Display     │
│  └──────────────┘           │
└─────────────────────────────────────────────────────────────┘
```

## 2. 详细组件树

### 2.1 Popup 层
```
popup/
├── popup.html              # 根容器
│   └── #app
│       ├── .header         # 标题栏
│       ├── .mode-toggle    # 模式切换组件
│       │   ├── label       # "浏览模式"
│       │   ├── input[type=radio]
│       │   ├── label       # "编辑模式"
│       │   └── input[type=radio]
│       ├── .stats          # 统计信息
│       │   ├── .stat-item  # 评论数
│       │   └── .stat-item  # 修改数
│       ├── .actions        # 操作按钮
│       │   ├── #export-btn # 导出按钮
│       │   └── #import-btn # 导入按钮
│       └── .footer         # 底部菜单
│           ├── .menu-item  # 设置
│           └── .menu-item  # 关于
│
├── popup.css               # 样式
│   ├── :root               # CSS 变量
│   ├── .header             # 头部样式
│   ├── .mode-toggle        # 模式切换样式
│   ├── .stats              # 统计样式
│   ├── .actions            # 按钮样式
│   └── .footer             # 底部样式
│
└── popup.js                # 逻辑
    ├── init()              # 初始化
    ├── bindEvents()        # 事件绑定
    ├── updateStats()       # 更新统计
    ├── toggleMode()        # 切换模式
    ├── exportData()        # 导出数据
    └── importData()        # 导入数据
```

### 2.2 Content Script 层
```
content/
└── content.js              # 入口文件
    ├── init()              # 初始化
    ├── loadPageData()      # 加载页面数据
    └── setupMessageListener() # 消息监听

└── comment/                # 评论模块
    ├── CommentManager.js   # 评论管理器（核心）
    │   ├── constructor()
    │   ├── addComment(selector, content, position)
    │   ├── removeComment(commentId)
    │   ├── getComments()
    │   ├── renderAllComments()
    │   └── saveToStorage()
    │
    ├── CommentInput.js     # 评论输入框
    │   ├── constructor()
    │   ├── show(selection) # 显示输入框
    │   ├── hide()          # 隐藏输入框
    │   ├── onSubmit(callback)
    │   └── onCancel(callback)
    │
    ├── CommentMarker.js    # 评论标记
    │   ├── constructor(comment)
    │   ├── render()        # 渲染标记
    │   ├── highlight()     # 高亮元素
    │   └── getPosition()   # 获取位置
    │
    └── CommentBubble.js    # 评论气泡
        ├── constructor(comment)
        ├── show(anchorElement)
        ├── hide()
        ├── onDelete(callback)
        └── updatePosition()

└── editor/                 # 编辑模块
    ├── EditorManager.js    # 编辑器管理器（核心）
    │   ├── constructor()
    │   ├── enableEditMode()
    │   ├── disableEditMode()
    │   ├── isEditMode()
    │   └── toggleMode()
    │
    ├── ElementHighlighter.js # 元素高亮
    │   ├── constructor()
    │   ├── highlightAll()  # 高亮所有可编辑元素
    │   ├── clearAll()      # 清除所有高亮
    │   ├── highlightElement(el)
    │   └── setupHoverEffects()
    │
    ├── TextEditor.js       # 文本编辑器
    │   ├── constructor()
    │   ├── enableEditing(element)
    │   ├── disableEditing(element)
    │   ├── saveEdit(element, newContent)
    │   └── cancelEdit(element)
    │
    └── ElementDeleter.js   # 元素删除
        ├── constructor()
        ├── deleteElement(element)
        ├── restoreElement(placeholder)
        ├── createPlaceholder(originalElement)
        └── removePlaceholder(placeholder)

└── utils/                  # 工具模块
    ├── SelectorGenerator.js # 选择器生成
    │   ├── generate(element)
    │   ├── generateXPath(element)
    │   └── findElement(selector)
    │
    ├── StorageAdapter.js   # 存储适配器
    │   ├── getPageData(pageUrl)
    │   ├── savePageData(pageUrl, data)
    │   ├── addComment(pageUrl, comment)
    │   ├── removeComment(pageUrl, commentId)
    │   ├── addModification(pageUrl, mod)
    │   └── clearPageData(pageUrl)
    │
    └── ImportExport.js     # 导入导出
        ├── exportData(pageData)
        ├── importData(file)
        └── validateData(data)
```

### 2.3 Background 层
```
background/
└── background.js           # Service Worker
    ├── onMessage(message, sender, sendResponse)
    ├── onInstalled()       # 安装事件
    ├── routeToContent(tabId, message)
    └── cache management
```

### 2.4 样式层
```
styles/
└── shared.css              # 共享样式
    ├── :root               # CSS 变量
    ├── .prt-comment-marker # 评论标记样式
    ├── .prt-comment-input  # 评论输入框样式
    ├── .prt-comment-bubble # 评论气泡样式
    ├── .prt-editable       # 可编辑元素样式
    ├── .prt-placeholder    # 占位标记样式
    ├── .prt-mode-indicator # 模式指示器样式
    └── @keyframes          # 动画定义
```

## 3. 组件依赖关系

```
┌────────────────────────────────────────────────────────┐
│                     依赖关系图                          │
├────────────────────────────────────────────────────────┤
│                                                        │
│  popup.js                                              │
│    ├── chrome.runtime API                              │
│    └── 发送消息到 background.js                        │
│                                                        │
│  background.js                                         │
│    ├── chrome.runtime API                              │
│    ├── chrome.tabs API                                 │
│    └── 转发消息到 content.js                           │
│                                                        │
│  content.js                                            │
│    ├── chrome.runtime API                              │
│    ├── chrome.storage API                              │
│    ├── CommentManager                                  │
│    ├── EditorManager                                   │
│    └── StorageAdapter                                  │
│                                                        │
│  CommentManager                                        │
│    ├── CommentInput                                    │
│    ├── CommentMarker                                   │
│    ├── CommentBubble                                   │
│    └── SelectorGenerator                               │
│                                                        │
│  EditorManager                                         │
│    ├── ElementHighlighter                              │
│    ├── TextEditor                                      │
│    └── ElementDeleter                                  │
│                                                        │
│  StorageAdapter                                        │
│    └── chrome.storage.local API                        │
│                                                        │
│  ImportExport                                          │
│    ├── StorageAdapter                                  │
│    └── 浏览器下载 API                                   │
│                                                        │
└────────────────────────────────────────────────────────┘
```

## 4. 数据流图

```
┌─────────────────────────────────────────────────────────┐
│                      数据流图                            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  用户操作                                                │
│     │                                                   │
│     ▼                                                   │
│  ┌─────────────┐                                        │
│  │ Popup / Page│                                        │
│  └──────┬──────┘                                        │
│         │                                               │
│         ▼                                               │
│  ┌─────────────┐      ┌──────────────┐                 │
│  │   Message   │─────►│  Background  │                 │
│  │   Event     │      │   Worker     │                 │
│  └─────────────┘      └──────┬───────┘                 │
│                              │                          │
│                              ▼                          │
│                       ┌──────────────┐                  │
│                       │   Content    │                  │
│                       │   Script     │                  │
│                       └──────┬───────┘                  │
│                              │                          │
│              ┌───────────────┼───────────────┐          │
│              │               │               │          │
│              ▼               ▼               ▼          │
│       ┌──────────┐   ┌──────────┐   ┌──────────┐       │
│       │ Comment  │   │ Editor   │   │ Storage  │       │
│       │ Manager  │   │ Manager  │   │ Adapter  │       │
│       └────┬─────┘   └────┬─────┘   └────┬─────┘       │
│            │              │              │              │
│            └──────────────┼──────────────┘              │
│                           │                             │
│                           ▼                             │
│                  ┌────────────────┐                     │
│                  │ chrome.storage │                     │
│                  │    .local      │                     │
│                  └────────────────┘                     │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## 5. 状态管理

### 5.1 全局状态
```javascript
// 存储在 Content Script 中
const appState = {
  pageUrl: '',                    // 当前页面 URL
  isEditMode: false,              // 编辑模式开关
  comments: [],                   // 评论列表
  modifications: [],              // 修改列表
  activeCommentId: null,          // 当前激活的评论 ID
  editingElement: null,           // 正在编辑的元素
};
```

### 5.2 组件状态
```javascript
// CommentInput 状态
const commentInputState = {
  isVisible: false,
  selection: null,
  content: '',
  position: { x: 0, y: 0 }
};

// EditorManager 状态
const editorState = {
  isEditMode: false,
  highlightEnabled: true,
  deletedElements: new Map()
};
```

## 6. API 接口定义

### 6.1 消息类型
```javascript
const MessageTypes = {
  // Popup → Background
  TOGGLE_MODE: 'TOGGLE_MODE',
  EXPORT_DATA: 'EXPORT_DATA',
  IMPORT_DATA: 'IMPORT_DATA',
  REQUEST_STATS: 'REQUEST_STATS',
  
  // Background → Content
  LOAD_DATA: 'LOAD_DATA',
  APPLY_MODE: 'APPLY_MODE',
  
  // Content → Background
  DATA_UPDATED: 'DATA_UPDATED',
  STATS_UPDATED: 'STATS_UPDATED',
  
  // Content → Content (内部)
  SELECTION_CHANGED: 'SELECTION_CHANGED',
  ELEMENT_CLICKED: 'ELEMENT_CLICKED'
};
```

### 6.2 Storage API
```javascript
// StorageAdapter 提供的方法
interface StorageAdapter {
  getPageData(pageUrl: string): Promise<PageData>;
  savePageData(pageUrl: string, data: PageData): Promise<void>;
  addComment(pageUrl: string, comment: Comment): Promise<void>;
  removeComment(pageUrl: string, commentId: string): Promise<void>;
  addModification(pageUrl: string, mod: Modification): Promise<void>;
  clearPageData(pageUrl: string): Promise<void>;
}
```

---
*创建时间：2026-04-06*  
*版本：v1.0*
