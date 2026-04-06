/**
 * TextEditor.js
 * 文本编辑器 - 处理元素的文本编辑
 */

class TextEditor {
  constructor(pageUrl) {
    this.pageUrl = pageUrl;
    this.editingElement = null;
    this.originalContent = null;
    this.isEditing = false;
  }
  
  /**
   * 启用编辑
   * @param {Element} element - 目标元素
   */
  enableEditing(element) {
    if (this.isEditing) {
      // 先保存之前的编辑
      this.saveEdit();
    }
    
    this.editingElement = element;
    this.originalContent = element.innerHTML;
    
    // 添加编辑状态 class
    element.classList.add('prt-editing');
    
    // 设置为可编辑
    element.contentEditable = 'true';
    element.focus();
    
    // 选中文本
    this.selectElementContents(element);
    
    // 绑定保存事件
    element.addEventListener('blur', () => {
      this.saveEdit();
    }, { once: true });
    
    element.addEventListener('keydown', (e) => {
      // Enter 保存（如果是块级元素）
      if (e.key === 'Enter' && !e.shiftKey) {
        const blockElements = ['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TD', 'DIV'];
        if (blockElements.includes(element.tagName)) {
          e.preventDefault();
          this.saveEdit();
        }
      }
      // Esc 取消
      if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelEdit();
      }
    });
    
    this.isEditing = true;
  }
  
  /**
   * 禁用编辑
   * @param {Element} element - 目标元素
   */
  disableEditing(element) {
    if (!element) return;
    
    element.classList.remove('prt-editing');
    element.contentEditable = 'false';
    this.editingElement = null;
    this.originalContent = null;
    this.isEditing = false;
  }
  
  /**
   * 保存编辑
   */
  async saveEdit() {
    if (!this.editingElement || !this.isEditing) return;
    
    const element = this.editingElement;
    const newContent = element.innerHTML;
    
    // 检查内容是否变化
    if (newContent === this.originalContent) {
      this.disableEditing(element);
      return;
    }
    
    // 生成选择器
    const selector = SelectorGenerator.generate(element);
    const description = SelectorGenerator.generateDescription(element);
    
    // 创建修改记录
    const modification = {
      id: this.generateId(),
      selector: selector,
      elementDescription: description,
      originalContent: this.originalContent,
      newContent: newContent,
      type: 'text',
      createdAt: Date.now()
    };
    
    // 保存到存储
    await StorageAdapter.addModification(this.pageUrl, modification);
    
    // 禁用编辑
    this.disableEditing(element);
    
    // 通知数据更新
    this.notifyDataUpdated();
  }
  
  /**
   * 取消编辑
   */
  cancelEdit() {
    if (!this.editingElement) return;
    
    // 恢复原始内容
    this.editingElement.innerHTML = this.originalContent;
    this.disableEditing(this.editingElement);
  }
  
  /**
   * 选中元素内容
   * @param {Element} element - 目标元素
   */
  selectElementContents(element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
  
  /**
   * 生成唯一 ID
   * @returns {string} UUID
   */
  generateId() {
    return 'mod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  
  /**
   * 通知数据更新
   */
  notifyDataUpdated() {
    chrome.runtime.sendMessage({
      type: 'DATA_UPDATED',
      pageUrl: this.pageUrl,
      data: {
        modifications: true
      }
    });
  }
  
  /**
   * 恢复所有修改
   * @param {Array} modifications - 修改列表
   */
  async restoreAllModifications(modifications) {
    modifications.forEach(mod => {
      if (mod.type === 'text' && !mod.deleted) {
        const element = SelectorGenerator.findElement(mod.selector);
        if (element) {
          element.innerHTML = mod.newContent;
        }
      }
    });
  }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TextEditor;
}
