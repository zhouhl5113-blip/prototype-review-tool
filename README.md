# 🦞 Prototype Review Tool - 原型评审工具

一个 Chrome 浏览器扩展，用于在 HTML 原型页面上进行可视化评审，支持区域评论和直接编辑功能。

## ✨ 功能特性

### 核心功能
- **📝 页内评论** - 选中页面上任意区域，添加评论批注
- **✏️ 直接编辑** - 点击文字元素直接修改内容
- **🗑️ 删除元素** - 删除不需要的区块或元素
- **💾 本地存储** - 所有数据保存在 Chrome Storage，无需后端
- **📤 导出/导入** - 支持评审数据的导出和导入

### 使用场景
- 产品经理评审原型设计
- UI/UX 设计师收集反馈
- 研发团队理解产品需求
- 团队内部原型讨论

## 📦 安装方法

### 方式 1：开发者模式安装（推荐）

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 打开右上角的 **"开发者模式"** 开关
4. 点击 **"加载已解压的扩展程序"**
5. 选择本项目的根目录（包含 manifest.json 的目录）
6. 扩展安装成功，图标出现在浏览器工具栏

### 方式 2：打包安装

1. 在 `chrome://extensions/` 页面，点击 **"打包扩展程序"**
2. 选择项目根目录
3. 生成 `.crx` 文件
4. 将 `.crx` 文件拖入扩展页面安装

## 🚀 使用指南

### 基本使用流程

1. **打开原型页面**
   - 在浏览器中打开你的 HTML 原型文件（支持 file:// 协议）
   - 或访问任何 HTTP/HTTPS 网页

2. **启用插件**
   - 点击浏览器工具栏的插件图标
   - 确认插件已激活

3. **添加评论**
   - 用鼠标选中页面上任意文字或区域
   - 在弹出的输入框中输入评论
   - 点击"保存"或按 `Ctrl+Enter`
   - 评论标记会显示在选中位置

4. **查看评论**
   - 鼠标悬停在评论标记（黄色高亮）上
   - 查看完整的评论内容
   - 可删除评论

5. **编辑模式**
   - 点击插件图标，切换到"编辑模式"
   - 页面可编辑元素会显示蓝色边框
   - 点击文字元素直接编辑
   - 按 `Enter` 保存，按 `Esc` 取消

6. **删除元素**
   - 在编辑模式下，悬停在元素上
   - 点击元素右上角的红色 × 按钮
   - 确认删除
   - 原位置显示占位标记

7. **数据管理**
   - 点击插件图标
   - 点击"导出数据"保存评审数据
   - 点击"导入数据"加载他人的评审

### 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+Shift+E` | 切换编辑模式 |
| `Ctrl+Enter` | 保存评论（在输入框中） |
| `Esc` | 取消操作/关闭输入框 |

## 📁 项目结构

```
prototype-review-tool/
├── manifest.json           # 扩展清单文件
├── README.md               # 使用说明
├── icons/                  # 图标文件
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── popup/                  # Popup 界面
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── content/                # Content Script
│   ├── content.js          # 入口文件
│   ├── comment/            # 评论模块
│   │   ├── CommentInput.js
│   │   ├── CommentMarker.js
│   │   ├── CommentBubble.js
│   │   └── CommentManager.js
│   ├── editor/             # 编辑模块
│   │   ├── EditorManager.js
│   │   ├── ElementHighlighter.js
│   │   ├── TextEditor.js
│   │   └── ElementDeleter.js
│   └── utils/              # 工具模块
│       ├── SelectorGenerator.js
│       ├── StorageAdapter.js
│       └── ImportExport.js
├── background/             # Background Service Worker
│   └── background.js
└── styles/                 # 样式文件
    └── shared.css
```

## 🔧 技术栈

- **Manifest V3** - 最新版 Chrome 扩展标准
- **Vanilla JavaScript** - 纯原生 JS，无框架依赖
- **Chrome Storage API** - 本地数据存储
- **CSS Variables** - 灵活的样式系统

## 📊 数据存储

### 数据结构

```json
{
  "pageData": {
    "file:///path/to/page.html": {
      "comments": [
        {
          "id": "comment_xxx",
          "selector": "#product-title",
          "content": "价格需要调整",
          "createdAt": 1712400000000
        }
      ],
      "modifications": [
        {
          "id": "mod_xxx",
          "selector": ".price",
          "originalContent": "¥298",
          "newContent": "¥268",
          "type": "text"
        }
      ]
    }
  }
}
```

### 存储限制
- Chrome Storage Local 配额：约 5MB
- 支持约 100-200 条评论无性能问题
- 超出限制时会提示导出归档

## 🐛 已知问题

1. **动态内容定位** - 如果页面元素是动态生成的，刷新后可能找不到原元素
2. **跨域限制** - 某些网站可能限制 Content Script 注入
3. **复杂表格** - 表格内的评论标记可能位置不准确

## 📝 更新日志

### v1.0.0 (2026-04-06)
- ✅ 初始版本发布
- ✅ 页内评论功能
- ✅ 直接编辑功能
- ✅ 元素删除功能
- ✅ 数据导出/导入

## 📄 许可证

MIT License

## 👨‍💻 开发说明

### 调试模式

1. 打开 `chrome://extensions/`
2. 找到插件，点击 **"查看视图：background page"**
3. 打开控制台查看日志

### Content Script 调试

1. 在目标页面上按 `F12` 打开开发者工具
2. 控制台可以看到 `[PRT]` 前缀的日志

### 重新加载插件

修改代码后，在 `chrome://extensions/` 页面点击插件的 **刷新按钮**

## 🙏 致谢

感谢使用 Prototype Review Tool！

如有问题或建议，欢迎反馈。

---
*创建时间：2026-04-06*  
*版本：v1.0.0*
