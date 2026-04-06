/**
 * ElementHighlighter.js
 * 元素高亮器 - 在编辑模式下高亮可编辑元素
 */

class ElementHighlighter {
  constructor() {
    this.isHighlighting = false;
    this.highlightedElements = new Set();
    this.deleteButtons = new Map();
  }
  
  /**
   * 高亮所有可编辑元素
   */
  highlightAll() {
    if (this.isHighlighting) return;
    
    // 查找所有可编辑的文本元素
    const editableSelectors = [
      'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'span', 'div', 'li', 'td', 'th',
      'button', 'a', 'label',
      'figcaption', 'cite', 'blockquote'
    ];
    
    const selector = editableSelectors.join(', ');
    const elements = document.querySelectorAll(selector);
    
    elements.forEach(element => {
      // 跳过脚本和样式相关元素
      if (this.isSkippableElement(element)) return;
      
      // 跳过已经有内容的元素（避免嵌套问题）
      if (element.closest('.prt-comment-input-container, .prt-comment-bubble, .prt-mode-indicator')) return;
      
      this.highlightElement(element);
    });
    
    this.isHighlighting = true;
  }
  
  /**
   * 高亮单个元素
   * @param {Element} element - 目标元素
   */
  highlightElement(element) {
    if (this.highlightedElements.has(element)) return;
    
    element.classList.add('prt-editable');
    this.highlightedElements.add(element);
    
    // 添加删除按钮
    this.addDeleteButton(element);
    
    // 绑定事件
    this.bindElementEvents(element);
  }
  
  /**
   * 添加删除按钮
   * @param {Element} element - 目标元素
   */
  addDeleteButton(element) {
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'prt-delete-btn';
    deleteBtn.innerHTML = '×';
    deleteBtn.title = '删除元素';
    
    element.appendChild(deleteBtn);
    this.deleteButtons.set(element, deleteBtn);
  }
  
  /**
   * 绑定元素事件
   * @param {Element} element - 目标元素
   */
  bindElementEvents(element) {
    // 点击编辑
    element.addEventListener('click', (e) => {
      // 如果点击的是删除按钮，不触发编辑
      if (e.target.classList.contains('prt-delete-btn')) {
        return;
      }
      
      e.stopPropagation();
      
      // 通知编辑器管理器
      const event = new CustomEvent('prt-element-click', {
        bubbles: true,
        detail: { element }
      });
      element.dispatchEvent(event);
    });
    
    // 删除按钮事件
    const deleteBtn = this.deleteButtons.get(element);
    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        
        // 通知编辑器管理器
        const event = new CustomEvent('prt-element-delete', {
          bubbles: true,
          detail: { element }
        });
        element.dispatchEvent(event);
      });
    }
  }
  
  /**
   * 清除所有高亮
   */
  clearAll() {
    if (!this.isHighlighting) return;
    
    this.highlightedElements.forEach(element => {
      element.classList.remove('prt-editable');
      
      // 移除删除按钮
      const deleteBtn = this.deleteButtons.get(element);
      if (deleteBtn) {
        deleteBtn.remove();
        this.deleteButtons.delete(element);
      }
    });
    
    this.highlightedElements.clear();
    this.isHighlighting = false;
  }
  
  /**
   * 检查是否可跳过
   * @param {Element} element - 目标元素
   * @returns {boolean} 是否可跳过
   */
  isSkippableElement(element) {
    const skipTags = ['SCRIPT', 'STYLE', 'NOSCRIPT', 'INPUT', 'TEXTAREA', 'SELECT', 'OPTION'];
    const skipClasses = ['prt-comment-input-container', 'prt-comment-bubble', 'prt-mode-indicator', 'prt-deleted-placeholder'];
    
    // 检查标签
    if (skipTags.includes(element.tagName)) return true;
    
    // 检查 class
    const classList = element.classList;
    for (const cls of skipClasses) {
      if (classList.contains(cls)) return true;
    }
    
    // 检查是否在跳过元素内
    if (element.closest(skipTags.join(', '))) return true;
    if (element.closest('.' + skipClasses.join(', .'))) return true;
    
    return false;
  }
  
  /**
   * 重新高亮（页面变化后）
   */
  refresh() {
    this.clearAll();
    this.highlightAll();
  }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ElementHighlighter;
}
