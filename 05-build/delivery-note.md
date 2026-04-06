# 交付说明 (Delivery Note)

## 交付物清单

### 完整项目目录

```
prototype-review-tool/
├── manifest.json                    # Chrome 扩展清单
├── README.md                        # 使用说明
├── INSTALL.md                       # 快速安装指南
├── icons/
│   ├── generator.html              # 图标生成器
│   ├── README.md                   # 图标生成说明
│   ├── icon16.png                  # 16x16 图标（需生成）
│   ├── icon48.png                  # 48x48 图标（需生成）
│   └── icon128.png                 # 128x128 图标（需生成）
├── popup/
│   ├── popup.html                  # Popup 界面
│   ├── popup.css                   # Popup 样式
│   └── popup.js                    # Popup 逻辑
├── content/
│   ├── content.js                  # Content Script 入口
│   ├── comment/                    # 评论模块
│   │   ├── CommentInput.js
│   │   ├── CommentMarker.js
│   │   ├── CommentBubble.js
│   │   └── CommentManager.js
│   ├── editor/                     # 编辑模块
│   │   ├── EditorManager.js
│   │   ├── ElementHighlighter.js
│   │   ├── TextEditor.js
│   │   └── ElementDeleter.js
│   └── utils/                      # 工具模块
│       ├── SelectorGenerator.js
│       ├── StorageAdapter.js
│       └── ImportExport.js
├── background/
│   └── background.js               # Background Service Worker
├── styles/
│   └── shared.css                  # 共享样式
├── 04-prototype/html/
│   ├── demo-page.html              # 演示页面
│   └── README.md                   # 原型说明
└── 06-self-test/
    ├── test-matrix.md              # 测试矩阵
    ├── self-test-report.md         # 自测报告
    └── defect-list.md              # 缺陷清单
```

---

## 安装步骤

### 第一步：生成图标

1. 在浏览器中打开 `icons/generator.html`
2. 点击"下载所有图标"
3. 将下载的 PNG 文件放入 `icons/` 目录

### 第二步：加载扩展

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 打开"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目根目录

### 第三步：测试功能

打开 `04-prototype/html/demo-page.html` 进行功能测试。

---

## 功能验证清单

### P0 功能（必须验证）

- [ ] 选中文字添加评论
- [ ] 评论标记显示和悬停查看
- [ ] 切换到编辑模式
- [ ] 编辑文字内容并保存
- [ ] 刷新页面后数据恢复

### P1 功能（应该验证）

- [ ] 删除评论
- [ ] 删除元素
- [ ] 恢复删除的元素
- [ ] 导出数据
- [ ] 导入数据

### P2 功能（可选验证）

- [ ] 多条评论显示
- [ ] 快捷键操作
- [ ] 跨段落选中评论

---

## 已知问题

### 高优先级（已修复）

- ✅ BUG-001: ImportExport.js 拼写错误 - 已修复
- ✅ BUG-002: StorageAdapter 缺少 updateModification 方法 - 已修复

### 中优先级（待优化）

- ⚠️ BUG-003: 元素高亮可能包含插件自身元素
- ⚠️ BUG-004: 评论气泡定位可能超出视口

### 低优先级（可接受）

- ℹ️ BUG-006: 删除按钮可能遮挡小元素内容
- ℹ️ BUG-007: 评论时间格式不统一

---

## 技术限制

1. **存储配额** - Chrome Storage Local 约 5MB，支持约 100-200 条评论
2. **元素定位** - 动态内容刷新后可能找不到原元素
3. **CSP 限制** - 某些网站可能限制 Content Script 注入
4. **浏览器兼容** - 仅支持 Chrome 88+ 和 Chromium 系浏览器

---

## 后续优化建议

### 短期（1-2 周）

1. 修复中优先级 Bug
2. 添加单元测试
3. 优化元素定位算法

### 中期（1-2 月）

1. 支持评论回复/线程
2. 支持批量操作
3. 添加快捷键自定义

### 长期（3 月+）

1. 支持团队协作
2. 支持云端同步
3. 支持多浏览器

---

## 打包发布

### 方式 1：直接分发目录

将整个 `prototype-review-tool/` 目录打包为 zip 文件，用户解压后加载。

### 方式 2：打包为 CRX

1. 在 `chrome://extensions/` 点击"打包扩展程序"
2. 选择项目根目录
3. 生成 `.crx` 文件分发

### 方式 3：发布到 Chrome Web Store

1. 准备商店要求的素材（图标、截图、描述）
2. 在 Chrome Web Store Developer Dashboard 上传
3. 提交审核

---

## 维护说明

### 日志查看

- **Content Script**: 页面 F12 控制台，筛选 `[PRT]`
- **Background**: `chrome://extensions/` → 查看视图：background page
- **Popup**: 右键插件图标 → 检查弹出内容

### 数据清除

`chrome://extensions/` → 详情 → 网站存储 → 清除数据

### 版本更新

修改 `manifest.json` 中的 `version` 字段，重新加载扩展。

---
*创建时间：2026-04-06*  
*版本：v1.0.0*  
*交付状态：待人工测试验证*
