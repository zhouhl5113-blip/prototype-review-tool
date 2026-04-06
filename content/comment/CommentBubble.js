/**
 * CommentBubble.js
 * 评论气泡组件（独立版本）
 */

class CommentBubble {
  constructor() {
    this.currentBubble = null;
  }
  
  /**
   * 显示气泡
   * @param {Element} anchorElement - 锚点元素
   * @param {Object} comment - 评论对象
   * @param {Function} onDelete - 删除回调
   */
  show(anchorElement, comment, onDelete) {
    // 移除现有气泡
    this.hide();
    
    const bubble = document.createElement('div');
    bubble.className = 'prt-comment-bubble';
    bubble.innerHTML = `
      <div class="prt-comment-bubble-content">${this.escapeHtml(comment.content)}</div>
      <div class="prt-comment-bubble-footer">
        <span>${this.formatDate(comment.createdAt)}</span>
        <button class="prt-comment-bubble-delete" title="删除评论">🗑️</button>
      </div>
    `;
    
    // 定位
    this.positionBubble(bubble, anchorElement);
    document.body.appendChild(bubble);
    this.currentBubble = bubble;
    
    // 绑定删除事件
    const deleteBtn = bubble.querySelector('.prt-comment-bubble-delete');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (onDelete) {
        onDelete(comment.id);
      }
    });
    
    // 点击外部关闭
    setTimeout(() => {
      const closeHandler = () => {
        this.hide();
        document.removeEventListener('click', closeHandler);
      };
      document.addEventListener('click', closeHandler);
    }, 0);
  }
  
  /**
   * 隐藏气泡
   */
  hide() {
    if (this.currentBubble) {
      this.currentBubble.remove();
      this.currentBubble = null;
    }
  }
  
  /**
   * 定位气泡
   */
  positionBubble(bubble, anchorElement) {
    const rect = anchorElement.getBoundingClientRect();
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    
    let top = rect.top + scrollY - bubble.offsetHeight - 10;
    let left = rect.left + scrollX;
    
    if (top < scrollY) {
      top = rect.bottom + scrollY + 10;
    }
    
    const viewportWidth = window.innerWidth;
    if (left + bubble.offsetWidth > viewportWidth + scrollX) {
      left = viewportWidth + scrollX - bubble.offsetWidth - 20;
    }
    
    if (left < scrollX) {
      left = scrollX + 10;
    }
    
    bubble.style.top = `${top}px`;
    bubble.style.left = `${left}px`;
  }
  
  /**
   * HTML 转义
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
  
  /**
   * 格式化日期
   */
  formatDate(timestamp) {
    const date = new Date(timestamp);
    const diff = Date.now() - date;
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;
    
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CommentBubble;
}
