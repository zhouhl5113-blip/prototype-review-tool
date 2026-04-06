# 实现计划 (Implementation Plan)

## 1. 开发阶段划分

### 阶段 3.1：项目初始化（预计 30 分钟）
- [ ] 创建项目目录结构
- [ ] 编写 manifest.json（Manifest V3）
- [ ] 准备图标资源（使用 emoji 或简单图形）
- [ ] 配置开发环境

### 阶段 3.2：核心功能开发（预计 2-3 小时）

#### 3.2.1 Content Script 基础框架
- [ ] 创建 content.js 入口文件
- [ ] 实现消息监听（来自 Popup 和 Background）
- [ ] 实现页面 URL 识别和数据加载

#### 3.2.2 评论功能模块
- [ ] 选中文本检测（selectionchange 事件）
- [ ] 评论输入框 UI 创建和定位
- [ ] 评论保存逻辑（写入 Chrome Storage）
- [ ] 评论标记渲染（高亮 + 图标）
- [ ] 评论气泡显示（悬停查看）
- [ ] 评论删除功能

#### 3.2.3 编辑功能模块
- [ ] 编辑模式切换（添加/移除 class）
- [ ] 可编辑元素识别和高亮
- [ ] 文本编辑实现（contenteditable）
- [ ] 编辑保存逻辑
- [ ] 元素删除功能
- [ ] 占位标记渲染

#### 3.2.4 数据管理模块
- [ ] Chrome Storage 封装
- [ ] 数据序列化/反序列化
- [ ] 导出功能（生成 JSON 文件）
- [ ] 导入功能（解析 JSON 文件）

### 阶段 3.3：Popup 界面开发（预计 1 小时）
- [ ] 创建 popup.html
- [ ] 编写 popup.css 样式
- [ ] 实现 popup.js 逻辑
- [ ] 模式切换功能
- [ ] 统计信息显示
- [ ] 导出/导入按钮事件

### 阶段 3.4：Background Service Worker（预计 30 分钟）
- [ ] 创建 background.js
- [ ] 实现消息路由
- [ ] 处理扩展安装/更新事件

### 阶段 3.5：样式和动画（预计 1 小时）
- [ ] 编写共享样式 shared.css
- [ ] 实现动画效果
- [ ] 响应式适配
- [ ] 无障碍优化

### 阶段 3.6：测试和优化（预计 1 小时）
- [ ] 功能自测
- [ ] 性能优化
- [ ] Bug 修复
- [ ] 代码整理

---

## 2. 技术选型

### 核心 API
- **Chrome Extension API**: Manifest V3
- **Storage**: chrome.storage.local
- **Messaging**: chrome.runtime.sendMessage, chrome.tabs.sendMessage
- **Content Script**: 注入到所有 HTTP/HTTPS/File 页面

### 原生 JS 技术
- **DOM 操作**: 原生 API（无需 jQuery）
- **事件监听**: addEventListener
- **选择器**: querySelector, querySelectorAll
- **样式**: CSS Variables + 动态 class

### 构建工具
- **无构建工具**：纯原生 JS，便于理解和调试
- **可选优化**：后续可用 ESBuild 或 Webpack 打包

---

## 3. 文件结构

```
prototype-review-tool/
├── manifest.json                 # 扩展清单
├── README.md                     # 使用说明
├── icons/
│   ├── icon16.png               # 16x16 图标
│   ├── icon48.png               # 48x48 图标
│   └── icon128.png              # 128x128 图标
├── popup/
│   ├── popup.html               # Popup 界面
│   ├── popup.css                # Popup 样式
│   └── popup.js                 # Popup 逻辑
├── content/
│   ├── content.js               # Content Script 入口
│   ├── comment/
│   │   ├── CommentManager.js    # 评论管理器
│   │   ├── CommentInput.js      # 评论输入框
│   │   ├── CommentMarker.js     # 评论标记
│   │   └── CommentBubble.js     # 评论气泡
│   ├── editor/
│   │   ├── EditorManager.js     # 编辑器管理器
│   │   ├── ElementHighlighter.js # 元素高亮
│   │   ├── TextEditor.js        # 文本编辑器
│   │   └── ElementDeleter.js    # 元素删除
│   └── utils/
│       ├── SelectorGenerator.js # 选择器生成
│       ├── StorageAdapter.js    # 存储适配器
│       └── ImportExport.js      # 导入导出
├── background/
│   └── background.js            # Background Service Worker
└── styles/
    └── shared.css               # 共享样式
```

---

## 4. 开发优先级

### P0（必须实现）
1. manifest.json 基础配置
2. Content Script 注入
3. Popup 基础界面
4. 评论功能（选中 → 输入 → 保存 → 显示）
5. 编辑模式切换
6. 文本编辑功能
7. Chrome Storage 存储

### P1（应该实现）
1. 评论删除
2. 元素删除
3. 数据导出
4. 数据导入
5. 评论气泡显示

### P2（可以后续实现）
1. 快捷键支持
2. 撤销/重做
3. 批量操作
4. 主题切换
5. 设置界面

---

## 5. 关键技术点

### 5.1 元素定位策略
```javascript
// 生成稳定的选择器
function generateSelector(element) {
  // 1. 优先使用 ID
  if (element.id) return `#${element.id}`;
  
  // 2. 使用独特 class
  if (element.className && typeof element.className === 'string') {
    const classes = element.className.split(' ').filter(c => c);
    if (classes.length > 0) {
      return `${element.tagName.toLowerCase()}.${classes[0]}`;
    }
  }
  
  // 3. 使用 nth-child 路径
  const path = [];
  let current = element;
  while (current && current.nodeType === Node.ELEMENT_NODE) {
    let selector = current.tagName.toLowerCase();
    if (current.id) {
      selector = `#${current.id}`;
      path.unshift(selector);
      break;
    } else {
      const parent = current.parentNode;
      if (parent) {
        const siblings = Array.from(parent.children).filter(
          c => c.tagName === current.tagName
        );
        if (siblings.length > 1) {
          const index = siblings.indexOf(current) + 1;
          selector += `:nth-child(${index})`;
        }
      }
    }
    path.unshift(selector);
    current = current.parentNode;
  }
  
  return path.join(' > ');
}
```

### 5.2 数据存储结构
```javascript
// Storage 数据结构
{
  "pageData": {
    "file:///path/to/page.html": {
      "comments": [
        {
          "id": "uuid-123",
          "selector": "#product-title",
          "elementDescription": "H1 标题 - 波士顿龙虾",
          "content": "价格是否需要调整？",
          "position": { "x": 100, "y": 200, "width": 200, "height": 40 },
          "createdAt": 1712400000000,
          "updatedAt": 1712400000000
        }
      ],
      "modifications": [
        {
          "id": "uuid-456",
          "selector": ".price",
          "originalContent": "¥298",
          "newContent": "¥268",
          "type": "text",
          "createdAt": 1712400000000
        }
      ]
    }
  }
}
```

### 5.3 消息传递
```javascript
// Popup → Background → Content
// 消息类型定义
const MessageTypes = {
  // Popup 发送
  TOGGLE_MODE: 'TOGGLE_MODE',
  EXPORT_DATA: 'EXPORT_DATA',
  IMPORT_DATA: 'IMPORT_DATA',
  REQUEST_STATS: 'REQUEST_STATS',
  
  // Background 转发
  LOAD_DATA: 'LOAD_DATA',
  
  // Content 发送
  DATA_UPDATED: 'DATA_UPDATED',
  STATS_UPDATED: 'STATS_UPDATED'
};
```

---

## 6. 测试计划

### 6.1 功能测试
- [ ] 评论添加、显示、删除
- [ ] 文本编辑、保存、恢复
- [ ] 元素删除、占位、恢复
- [ ] 数据导出、导入
- [ ] 模式切换

### 6.2 兼容性测试
- [ ] Chrome 88+
- [ ] 本地文件协议 (file://)
- [ ] HTTP/HTTPS 页面
- [ ] 不同分辨率

### 6.3 性能测试
- [ ] 50 条评论的页面性能
- [ ] 100 条评论的页面性能
- [ ] 大数据量导入导出

---

## 7. 交付清单

- [ ] manifest.json
- [ ] popup.html, popup.css, popup.js
- [ ] content.js 及所有模块
- [ ] background.js
- [ ] shared.css
- [ ] 图标文件
- [ ] README.md
- [ ] 测试报告

---
*创建时间：2026-04-06*  
*版本：v1.0*
