/**
 * CommentManager.js
 * 评论管理器 - 核心评论功能管理
 */

class CommentManager {
  constructor(pageUrl) {
    this.pageUrl = pageUrl;
    this.comments = [];
    this.commentInput = null;
    this.commentMarkers = new Map();
    this.isInitialized = false;
  }
  
  /**
   * 初始化
   */
  async init() {
    if (this.isInitialized) return;
    
    // 加载评论数据
    await this.loadComments();
    
    // 创建评论输入框
    this.commentInput = new CommentInput();
    this.commentInput.onSubmit((content, selection) => {
      this.addComment(content, selection);
    });
    
    // 绑定选中事件
    this.bindSelectionEvent();
    
    // 渲染所有评论标记
    this.renderAllComments();
    
    this.isInitialized = true;
  }
  
  /**
   * 加载评论
   */
  async loadComments() {
    const data = await StorageAdapter.getPageData(this.pageUrl);
    this.comments = data.comments || [];
  }
  
  /**
   * 绑定选中事件
   */
  bindSelectionEvent() {
    let selectionTimeout = null;
    
    document.addEventListener('selectionchange', () => {
      // 防抖
      if (selectionTimeout) {
        clearTimeout(selectionTimeout);
      }
      
      selectionTimeout = setTimeout(() => {
        const selection = window.getSelection();
        
        // 检查是否在编辑模式中
        if (selection && !selection.isCollapsed && this.commentInput) {
          // 检查选中的是否在可评论区域（排除输入框等）
          const anchorNode = selection.anchorNode;
          if (anchorNode && !this.isInInputBox(anchorNode)) {
            this.commentInput.show(selection);
          }
        }
      }, 150);
    });
  }
  
  /**
   * 检查是否在输入框内
   */
  isInInputBox(node) {
    let current = node;
    while (current) {
      if (current.tagName && ['INPUT', 'TEXTAREA'].includes(current.tagName)) {
        return true;
      }
      current = current.parentNode;
    }
    return false;
  }
  
  /**
   * 添加评论
   * @param {string} content - 评论内容
   * @param {Selection} selection - 选中的内容
   */
  async addComment(content, selection) {
    if (!selection || selection.isCollapsed) return;
    
    const range = selection.getRangeAt(0);
    const element = range.commonAncestorContainer.parentElement;
    
    if (!element) return;
    
    // 生成选择器
    const selector = SelectorGenerator.generate(element);
    const description = SelectorGenerator.generateDescription(element);
    const position = SelectorGenerator.getPosition(element);
    
    // 创建评论对象
    const comment = {
      id: this.generateId(),
      selector: selector,
      elementDescription: description,
      content: content,
      position: position,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    
    // 保存到存储
    await StorageAdapter.addComment(this.pageUrl, comment);
    
    // 添加到本地列表
    this.comments.push(comment);
    
    // 创建并渲染标记
    const marker = new CommentMarker(comment);
    marker.onDelete((commentId) => {
      this.removeComment(commentId);
    });
    marker.render();
    this.commentMarkers.set(comment.id, marker);
    
    // 通知数据更新
    this.notifyDataUpdated();
  }
  
  /**
   * 移除评论
   * @param {string} commentId - 评论 ID
   */
  async removeComment(commentId) {
    // 从存储中删除
    await StorageAdapter.removeComment(this.pageUrl, commentId);
    
    // 从本地列表删除
    this.comments = this.comments.filter(c => c.id !== commentId);
    
    // 移除标记
    const marker = this.commentMarkers.get(commentId);
    if (marker) {
      marker.remove();
      this.commentMarkers.delete(commentId);
    }
    
    // 通知数据更新
    this.notifyDataUpdated();
  }
  
  /**
   * 渲染所有评论
   */
  renderAllComments() {
    // 清除现有标记
    this.commentMarkers.forEach(marker => marker.remove());
    this.commentMarkers.clear();
    
    // 渲染每条评论
    this.comments.forEach(comment => {
      const marker = new CommentMarker(comment);
      marker.onDelete((commentId) => {
        this.removeComment(commentId);
      });
      marker.render();
      this.commentMarkers.set(comment.id, marker);
    });
  }
  
  /**
   * 获取所有评论
   * @returns {Array} 评论列表
   */
  getComments() {
    return this.comments;
  }
  
  /**
   * 生成唯一 ID
   * @returns {string} UUID
   */
  generateId() {
    return 'comment_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  
  /**
   * 通知数据更新
   */
  notifyDataUpdated() {
    // 发送消息给 Background，通知 Popup 更新统计
    chrome.runtime.sendMessage({
      type: 'DATA_UPDATED',
      pageUrl: this.pageUrl,
      data: {
        comments: this.comments.length
      }
    });
  }
  
  /**
   * 保存所有评论到存储
   */
  async saveToStorage() {
    const data = await StorageAdapter.getPageData(this.pageUrl);
    data.comments = this.comments;
    await StorageAdapter.savePageData(this.pageUrl, data);
  }
  
  /**
   * 销毁管理器
   */
  destroy() {
    if (this.commentInput) {
      this.commentInput.destroy();
    }
    
    this.commentMarkers.forEach(marker => marker.remove());
    this.commentMarkers.clear();
    this.comments = [];
  }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CommentManager;
}
