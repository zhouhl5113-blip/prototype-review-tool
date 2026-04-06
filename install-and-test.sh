#!/bin/bash
# 原型评审工具 - 自动化安装测试脚本

set -e

PROJECT_DIR="/home/admin/Documents/产品设计空间/projects/prototype-review-tool"
CHROME_PROFILE_DIR="/tmp/chrome-test-profile"

echo "======================================"
echo "🦞 原型评审工具 - 安装测试脚本"
echo "======================================"
echo ""

# 1. 验证文件完整性
echo "1️⃣  验证文件完整性..."
cd "$PROJECT_DIR"

REQUIRED_FILES=(
  "manifest.json"
  "popup/popup.html"
  "popup/popup.css"
  "popup/popup.js"
  "content/content.js"
  "background/background.js"
  "styles/shared.css"
  "icons/icon16.png"
  "icons/icon48.png"
  "icons/icon128.png"
)

MISSING=0
for file in "${REQUIRED_FILES[@]}"; do
  if [ ! -f "$file" ]; then
    echo "  ❌ 缺失：$file"
    MISSING=$((MISSING + 1))
  else
    echo "  ✅ $file"
  fi
done

if [ $MISSING -gt 0 ]; then
  echo ""
  echo "❌ 缺少 $MISSING 个文件，无法继续安装"
  exit 1
fi

echo ""
echo "✅ 所有必要文件存在"
echo ""

# 2. 验证 manifest.json
echo "2️⃣  验证 manifest.json..."
if cat manifest.json | python3 -m json.tool > /dev/null 2>&1; then
  echo "  ✅ manifest.json 格式正确"
else
  echo "  ❌ manifest.json 格式错误"
  exit 1
fi

# 检查 Manifest V3
if grep -q '"manifest_version": 3' manifest.json; then
  echo "  ✅ 使用 Manifest V3"
else
  echo "  ❌ 需要使用 Manifest V3"
  exit 1
fi

echo ""

# 3. 验证 JavaScript 语法
echo "3️⃣  验证 JavaScript 语法..."
JS_FILES=(
  "content/content.js"
  "background/background.js"
  "popup/popup.js"
)

SYNTAX_ERROR=0
for file in "${JS_FILES[@]}"; do
  if node --check "$file" 2>/dev/null; then
    echo "  ✅ $file"
  else
    echo "  ❌ $file 有语法错误"
    SYNTAX_ERROR=$((SYNTAX_ERROR + 1))
  fi
done

if [ $SYNTAX_ERROR -gt 0 ]; then
  echo ""
  echo "❌ $SYNTAX_ERROR 个文件有语法错误"
  exit 1
fi

echo ""
echo "✅ 所有 JavaScript 文件语法正确"
echo ""

# 4. 启动测试服务器
echo "4️⃣  启动测试服务器..."
cd "$PROJECT_DIR/04-prototype/html"
python3 -m http.server 8889 &
SERVER_PID=$!
echo "  ✅ 测试服务器已启动 (PID: $SERVER_PID)"
echo "  📄 测试页面：http://localhost:8889/demo-page.html"
echo ""

# 5. 提供安装说明
echo "======================================"
echo "✅ 预安装检查完成！"
echo "======================================"
echo ""
echo "📋 请按以下步骤手动安装扩展："
echo ""
echo "1. 打开 Chrome 浏览器"
echo "2. 访问 chrome://extensions/"
echo "3. 打开右上角的 '开发者模式' 开关"
echo "4. 点击 '加载已解压的扩展程序'"
echo "5. 选择目录：$PROJECT_DIR"
echo "6. 确认扩展出现在列表中"
echo ""
echo "🧪 测试步骤："
echo ""
echo "1. 访问测试页面：http://localhost:8889/demo-page.html"
echo "2. 点击浏览器工具栏的扩展图标"
echo "3. 切换到'编辑模式'"
echo "4. 选中页面文字，添加评论"
echo "5. 点击文字元素进行编辑"
echo "6. 验证评论和修改保存成功"
echo ""
echo "📊 测试完成后，请记录测试结果到："
echo "   $PROJECT_DIR/06-self-test/self-test-report.md"
echo ""

# 清理函数
cleanup() {
  echo ""
  echo "正在清理..."
  kill $SERVER_PID 2>/dev/null || true
  echo "✅ 测试服务器已停止"
}

trap cleanup EXIT

echo "======================================"
echo "脚本执行完成！"
echo "======================================"
