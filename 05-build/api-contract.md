# API 契约 (API Contract)

## 概述

本插件为纯前端实现，无后端 API。主要接口契约为 Chrome Extension API 和 Chrome Storage API。

---

## Chrome Extension API

### 权限声明

```json
{
  "permissions": [
    "storage",
    "activeTab"
  ],
  "host_permissions": [
    "http://*/*",
    "https://*/*",
    "file:///*"
  ]
}
```

### Message 接口

#### Popup → Background → Content

| 消息类型 | 方向 | 参数 | 响应 |
|----------|------|------|------|
| `TOGGLE_MODE` | P→B→C | - | `{ success, isEditMode }` |
| `APPLY_MODE` | P→B→C | `{ mode: 'edit' \| 'view' }` | `{ success, isEditMode }` |
| `LOAD_DATA` | P→B→C | - | `{ success }` |
| `EXPORT_DATA` | P→B→C | - | `{ success }` |
| `IMPORT_DATA` | P→B→C | `{ data: Object }` | `{ success }` |
| `GET_STATS` | P→B→C | - | `{ comments, modifications }` |

#### Content → Background → Popup

| 消息类型 | 方向 | 参数 | 说明 |
|----------|------|------|------|
| `DATA_UPDATED` | C→B→P | `{ pageUrl, data }` | 数据更新通知 |
| `STATS_UPDATED` | C→B→P | `{ stats }` | 统计更新通知 |
| `MODE_CHANGED` | C→B→P | `{ isEditMode }` | 模式变化通知 |

---

## Chrome Storage API

### 数据结构

```typescript
interface StorageData {
  pageData: {
    [pageUrl: string]: PageData;
  };
}

interface PageData {
  comments: Comment[];
  modifications: Modification[];
  lastUpdated: number;
}

interface Comment {
  id: string;              // UUID
  selector: string;        // CSS 选择器
  elementDescription: string;
  content: string;
  position?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  createdAt: number;
  updatedAt: number;
}

interface Modification {
  id: string;              // UUID
  selector: string;        // CSS 选择器
  elementDescription: string;
  originalContent: string;
  newContent: string;
  type: 'text' | 'delete';
  deleted?: boolean;
  placeholderSelector?: string;
  createdAt: number;
}
```

### Storage 操作方法

```typescript
// 获取页面数据
StorageAdapter.getPageData(pageUrl: string): Promise<PageData>

// 保存页面数据
StorageAdapter.savePageData(pageUrl: string, data: PageData): Promise<void>

// 添加评论
StorageAdapter.addComment(pageUrl: string, comment: Comment): Promise<void>

// 移除评论
StorageAdapter.removeComment(pageUrl: string, commentId: string): Promise<void>

// 更新评论
StorageAdapter.updateComment(pageUrl: string, commentId: string, updates: object): Promise<void>

// 添加修改记录
StorageAdapter.addModification(pageUrl: string, mod: Modification): Promise<void>

// 移除修改记录
StorageAdapter.removeModification(pageUrl: string, modId: string): Promise<void>

// 更新修改记录
StorageAdapter.updateModification(pageUrl: string, modId: string, updates: object): Promise<void>

// 获取统计数据
StorageAdapter.getStats(pageUrl: string): Promise<{ comments: number, modifications: number }>
```

---

## 导入/导出数据格式

### 导出文件格式

```json
{
  "version": "1.0",
  "exportedAt": 1712400000000,
  "pageTitle": "原型页面名称",
  "pageUrl": "file:///path/to/page.html",
  "comments": [],
  "modifications": []
}
```

### 导入数据验证

```typescript
interface ImportData {
  version: string;         // 必须为 "1.0"
  exportedAt: number;      // 导出时间戳
  pages?: {                // 批量导入时使用
    [pageUrl: string]: PageData
  };
  // 或单页面数据
  pageTitle?: string;
  pageUrl?: string;
  comments?: Comment[];
  modifications?: Modification[];
}
```

---

## DOM 事件接口

### 自定义事件

| 事件名 | 触发时机 | .detail |
|--------|----------|---------|
| `prt-element-click` | 编辑模式下点击元素 | `{ element: Element }` |
| `prt-element-delete` | 点击删除按钮 | `{ element: Element }` |

### 监听示例

```javascript
document.addEventListener('prt-element-click', (e) => {
  const element = e.detail.element;
  // 进入编辑状态
});

document.addEventListener('prt-element-delete', (e) => {
  const element = e.detail.element;
  // 确认删除
});
```

---

## CSS 类名契约

### 插件类名前缀

所有插件样式使用 `prt-` 前缀，避免与页面样式冲突。

### 核心类名

| 类名 | 用途 |
|------|------|
| `prt-comment-marker` | 评论标记高亮 |
| `prt-comment-input-container` | 评论输入框容器 |
| `prt-comment-bubble` | 评论气泡 |
| `prt-editable` | 可编辑元素 |
| `prt-editing` | 编辑中元素 |
| `prt-mode-indicator` | 编辑模式指示器 |
| `prt-delete-btn` | 删除按钮 |
| `prt-deleted-placeholder` | 删除占位标记 |
| `prt-confirm-dialog` | 确认对话框 |

---

## 错误处理

### 错误码约定

| 错误类型 | 处理方式 |
|----------|----------|
| Storage 配额超限 | 提示用户导出数据后清理 |
| 元素定位失败 | 使用位置标记备用方案 |
| JSON 解析失败 | 显示具体错误信息 |
| 消息传递失败 | 重试或提示刷新页面 |

---
*创建时间：2026-04-06*  
*版本：v1.0*
