/**
 * CommentMarker.js
 * 评论标记组件 - 在页面上高亮显示有评论的区域
 */

class CommentMarker {
  /**
   * 构造函数
   * @param {Object} comment - 评论对象
   */
  constructor(comment) {
    this.comment = comment;
    this.element = null;
    this.markerElement = null;
  }
  
  /**
   * 渲染评论标记
   */
  render() {
    // 查找元素
    this.element = this.findElement();
    
    if (this.element) {
      this.highlightElement();
    } else {
      // 元素找不到，使用位置标记（备用方案）
      this.createPositionMarker();
    }
  }
  
  /**
   * 查找元素
   * @returns {Element|null}
   */
  findElement() {
    if (!this.comment.selector) {
      return null;
    }
    
    // 尝试使用选择器查找
    try {
      const element = document.querySelector(this.comment.selector);
      if (element) {
        return element;
      }
    } catch (e) {
      // 选择器无效
    }
    
    // 尝试使用 XPath
    if (this.comment.selector.startsWith('/')) {
      try {
        const result = document.evaluate(
          this.comment.selector,
          document,
          null,
          XPathResult.FIRST_ORDERED_NODE_TYPE,
          null
        );
        return result.singleNodeValue;
      } catch (e) {
        // XPath 无效
      }
    }
    
    return null;
  }
  
  /**
   * 高亮元素
   */
  highlightElement() {
    if (!this.element) return;
    
    // 检查是否已有标记
    const existingMarker = this.element.querySelector('.prt-comment-marker');
    if (existingMarker) {
      // 更新标记计数
      const count = parseInt(existingMarker.getAttribute('data-comment-count') || '1') + 1;
      existingMarker.setAttribute('data-comment-count', count >= 3 ? '3+' : count.toString());
      return;
    }
    
    // 创建标记包装器
    this.markerElement = document.createElement('span');
    this.markerElement.className = 'prt-comment-marker';
    this.markerElement.setAttribute('data-comment-id', this.comment.id);
    this.markerElement.setAttribute('data-comment-count', '1');
    
    // 包裹元素内容
    const parent = this.element.parentNode;
    const nextSibling = this.element.nextSibling;
    
    // 将原元素替换为标记包装器
    parent.removeChild(this.element);
    this.markerElement.appendChild(this.element);
    
    if (nextSibling) {
      parent.insertBefore(this.markerElement, nextSibling);
    } else {
      parent.appendChild(this.markerElement);
    }
    
    // 添加悬停事件
    this.markerElement.addEventListener('mouseenter', (e) => {
      e.stopPropagation();
      this.showBubble();
    });
    
    this.markerElement.addEventListener('mouseleave', (e) => {
      e.stopPropagation();
      this.hideBubble();
    });
    
    this.markerElement.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showBubble();
    });
  }
  
  /**
   * 创建位置标记（当元素找不到时）
   */
  createPositionMarker() {
    if (!this.comment.position) return;
    
    const { x, y, width, height } = this.comment.position;
    
    const marker = document.createElement('div');
    marker.className = 'prt-comment-marker prt-position-marker';
    marker.setAttribute('data-comment-id', this.comment.id);
    marker.style.position = 'absolute';
    marker.style.left = `${x}px`;
    marker.style.top = `${y}px`;
    marker.style.width = `${width}px`;
    marker.style.height = `${height}px`;
    marker.style.pointerEvents = 'auto';
    
    marker.addEventListener('mouseenter', () => {
      this.showBubble();
    });
    
    marker.addEventListener('mouseleave', () => {
      this.hideBubble();
    });
    
    document.body.appendChild(marker);
    this.markerElement = marker;
  }
  
  /**
   * 显示评论气泡
   */
  showBubble() {
    // 移除其他气泡
    this.hideAllBubbles();
    
    const bubble = document.createElement('div');
    bubble.className = 'prt-comment-bubble';
    bubble.setAttribute('data-comment-id', this.comment.id);
    
    bubble.innerHTML = `
      <div class="prt-comment-bubble-content">${this.escapeHtml(this.comment.content)}</div>
      <div class="prt-comment-bubble-footer">
        <span>${this.formatDate(this.comment.createdAt)}</span>
        <button class="prt-comment-bubble-delete" title="删除评论">🗑️</button>
      </div>
    `;
    
    // 定位气泡
    this.positionBubble(bubble);
    
    document.body.appendChild(bubble);
    
    // 绑定删除事件
    const deleteBtn = bubble.querySelector('.prt-comment-bubble-delete');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.onDeleteCallback) {
        this.onDeleteCallback(this.comment.id);
      }
    });
    
    // 点击外部关闭
    setTimeout(() => {
      document.addEventListener('click', this.hideAllBubblesHandler);
    }, 0);
  }
  
  /**
   * 隐藏评论气泡
   */
  hideBubble() {
    const bubble = document.querySelector(`.prt-comment-bubble[data-comment-id="${this.comment.id}"]`);
    if (bubble) {
      bubble.remove();
    }
  }
  
  /**
   * 隐藏所有气泡
   */
  hideAllBubbles() {
    const bubbles = document.querySelectorAll('.prt-comment-bubble');
    bubbles.forEach(b => b.remove());
    document.removeEventListener('click', this.hideAllBubblesHandler);
  }
  
  /**
   * 隐藏所有气泡的处理器（绑定 this）
   */
  hideAllBubblesHandler = () => {
    this.hideAllBubbles();
  };
  
  /**
   * 定位气泡
   * @param {Element} bubble - 气泡元素
   */
  positionBubble(bubble) {
    const marker = this.markerElement || this.element;
    if (!marker) return;
    
    const rect = marker.getBoundingClientRect();
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    
    // 默认显示在上方
    let top = rect.top + scrollY - bubble.offsetHeight - 10;
    let left = rect.left + scrollX;
    
    // 如果上方空间不足，显示在下方
    if (top < scrollY) {
      top = rect.bottom + scrollY + 10;
    }
    
    // 如果右侧超出视口，调整位置
    const viewportWidth = window.innerWidth;
    if (left + bubble.offsetWidth > viewportWidth + scrollX) {
      left = viewportWidth + scrollX - bubble.offsetWidth - 20;
    }
    
    // 确保不超出左边界
    if (left < scrollX) {
      left = scrollX + 10;
    }
    
    bubble.style.top = `${top}px`;
    bubble.style.left = `${left}px`;
  }
  
  /**
   * 设置删除回调
   * @param {Function} callback - 回调函数 (commentId) => {}
   */
  onDelete(callback) {
    this.onDeleteCallback = callback;
  }
  
  /**
   * 移除标记
   */
  remove() {
    if (this.markerElement && this.markerElement.parentNode) {
      // 解包元素
      const parent = this.markerElement.parentNode;
      while (this.markerElement.firstChild) {
        parent.insertBefore(this.markerElement.firstChild, this.markerElement);
      }
      this.markerElement.remove();
    }
    
    // 移除位置标记
    const positionMarker = document.querySelector(`.prt-position-marker[data-comment-id="${this.comment.id}"]`);
    if (positionMarker) {
      positionMarker.remove();
    }
    
    this.hideBubble();
  }
  
  /**
   * HTML 转义
   * @param {string} text - 原始文本
   * @returns {string} 转义后的文本
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
  
  /**
   * 格式化日期
   * @param {number} timestamp - 时间戳
   * @returns {string} 格式化后的日期
   */
  formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    // 少于 1 分钟
    if (diff < 60000) {
      return '刚刚';
    }
    
    // 少于 1 小时
    if (diff < 3600000) {
      return `${Math.floor(diff / 60000)}分钟前`;
    }
    
    // 少于 24 小时
    if (diff < 86400000) {
      return `${Math.floor(diff / 3600000)}小时前`;
    }
    
    // 少于 7 天
    if (diff < 604800000) {
      return `${Math.floor(diff / 86400000)}天前`;
    }
    
    // 格式化日期
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    if (year === now.getFullYear()) {
      return `${month}-${day} ${hours}:${minutes}`;
    }
    
    return `${year}-${month}-${day}`;
  }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CommentMarker;
}
