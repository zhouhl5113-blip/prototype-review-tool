# 图标生成说明

由于无法直接创建 PNG 文件，请使用以下方式生成图标：

## 方式 1：使用 emoji 转换

1. 访问在线图标生成网站：
   - https://emoji-img.com/
   - https://getemoji.com/

2. 使用 emoji: 🦞 (龙虾)

3. 生成以下尺寸的 PNG：
   - 16x16
   - 48x48
   - 128x128

4. 保存到 `icons/` 目录，命名为：
   - icon16.png
   - icon48.png
   - icon128.png

## 方式 2：使用 Canvas 绘制

创建一个简单的 HTML 文件来生成图标：

```html
<!DOCTYPE html>
<html>
<head>
  <title>生成图标</title>
</head>
<body>
  <canvas id="canvas16" width="16" height="16"></canvas>
  <canvas id="canvas48" width="48" height="48"></canvas>
  <canvas id="canvas128" width="128" height="128"></canvas>
  
  <script>
    const sizes = [16, 48, 128];
    
    sizes.forEach(size => {
      const canvas = document.getElementById(`canvas${size}`);
      const ctx = canvas.getContext('2d');
      
      // 背景
      ctx.fillStyle = '#2196F3';
      ctx.fillRect(0, 0, size, size);
      
      // 绘制龙虾 emoji
      ctx.font = `${size * 0.8}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'white';
      ctx.fillText('🦞', size / 2, size / 2);
      
      // 下载
      const link = document.createElement('a');
      link.download = `icon${size}.png`;
      link.href = canvas.toDataURL();
      link.click();
    });
  </script>
</body>
</html>
```

## 方式 3：使用设计工具

使用 Figma、Sketch 或其他设计工具：

1. 创建 128x128 画布
2. 填充蓝色背景 (#2196F3)
3. 添加龙虾 emoji 或图标
4. 导出为 PNG（16px, 48px, 128px）

## 临时方案

如果暂时不需要图标，可以创建空的 PNG 文件或使用 Chrome 的默认图标：

```bash
# 创建 1x1 像素的透明 PNG 作为占位
# 然后手动替换为真实图标
```

---
*临时使用 emoji 🦞 作为插件标识*
