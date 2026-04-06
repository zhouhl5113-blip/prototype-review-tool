/**
 * CommentInput.js
 * 评论输入框组件
 */

class CommentInput {
  constructor() {
    this.container = null;
    this.textarea = null;
    this.isVisible = false;
    this.currentSelection = null;
    this.onSubmitCallback = null;
    this.onCancelCallback = null;
    
    this.init();
  }
  
  /**
   * 初始化
   */
  init() {
    // 创建输入框容器
    this.container = document.createElement('div');
    this.container.className = 'prt-comment-input-container prt-hidden';
    this.container.innerHTML = `
      <div class="prt-comment-input-header">添加评论</div>
      <textarea 
        class="prt-comment-input-textarea" 
        placeholder="请输入您的评论..."
        autofocus
      ></textarea>
      <div class="prt-comment-input-footer">
        <button class="prt-btn prt-btn-cancel">取消</button>
        <button class="prt-btn prt-btn-primary">保存</button>
      </div>
    `;
    
    document.body.appendChild(this.container);
    
    // 绑定事件
    this.bindEvents();
  }
  
  /**
   * 绑定事件
   */
  bindEvents() {
    const cancelButton = this.container.querySelector('.prt-btn-cancel');
    const saveButton = this.container.querySelector('.prt-btn-primary');
    this.textarea = this.container.querySelector('.prt-comment-input-textarea');
    
    // 取消按钮
    cancelButton.addEventListener('click', () => {
      this.hide();
      if (this.onCancelCallback) {
        this.onCancelCallback();
      }
    });
    
    // 保存按钮
    saveButton.addEventListener('click', () => {
      this.save();
    });
    
    // 文本框键盘事件
    this.textarea.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + Enter 保存
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        this.save();
      }
      // Esc 取消
      if (e.key === 'Escape') {
        e.preventDefault();
        this.hide();
        if (this.onCancelCallback) {
          this.onCancelCallback();
        }
      }
    });
    
    // 点击外部关闭
    document.addEventListener('mousedown', (e) => {
      if (this.isVisible && !this.container.contains(e.target)) {
        this.hide();
        if (this.onCancelCallback) {
          this.onCancelCallback();
        }
      }
    });
  }
  
  /**
   * 显示输入框
   * @param {Selection} selection - 选中的内容
   */
  show(selection) {
    if (!selection || selection.isCollapsed) {
      return;
    }
    
    this.currentSelection = selection;
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    
    // 计算位置
    const position = this.calculatePosition(rect);
    this.container.style.top = `${position.top}px`;
    this.container.style.left = `${position.left}px`;
    
    // 显示输入框
    this.container.classList.remove('prt-hidden');
    this.isVisible = true;
    
    // 聚焦文本框
    setTimeout(() => {
      this.textarea.focus();
    }, 0);
  }
  
  /**
   * 计算输入框位置
   * @param {DOMRect} rect - 选中区域的边界
   * @returns {Object} 位置 {top, left}
   */
  calculatePosition(rect) {
    const inputWidth = 320;
    const inputHeight = 200;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    
    let left = rect.right + scrollX + 10;
    let top = rect.top + scrollY;
    
    // 右侧空间不足时显示在左侧
    if (left + inputWidth > viewportWidth + scrollX) {
      left = rect.left + scrollX - inputWidth - 10;
    }
    
    // 确保不超出左边界
    if (left < scrollX) {
      left = scrollX + 10;
    }
    
    // 下方空间不足时显示在上方
    if (top + inputHeight > viewportHeight + scrollY) {
      top = rect.bottom + scrollY - inputHeight - 10;
    }
    
    // 确保不超出上边界
    if (top < scrollY) {
      top = scrollY + 10;
    }
    
    return { top, left };
  }
  
  /**
   * 隐藏输入框
   */
  hide() {
    this.container.classList.add('prt-hidden');
    this.isVisible = false;
    this.currentSelection = null;
    this.textarea.value = '';
  }
  
  /**
   * 保存评论
   */
  save() {
    const content = this.textarea.value.trim();
    
    if (!content) {
      this.textarea.focus();
      return;
    }
    
    if (this.onSubmitCallback) {
      this.onSubmitCallback(content, this.currentSelection);
    }
    
    this.hide();
  }
  
  /**
   * 设置保存回调
   * @param {Function} callback - 回调函数 (content, selection) => {}
   */
  onSubmit(callback) {
    this.onSubmitCallback = callback;
  }
  
  /**
   * 设置取消回调
   * @param {Function} callback - 回调函数
   */
  onCancel(callback) {
    this.onCancelCallback = callback;
  }
  
  /**
   * 销毁组件
   */
  destroy() {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CommentInput;
}
