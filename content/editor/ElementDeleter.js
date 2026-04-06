/**
 * ElementDeleter.js
 * 元素删除器 - 处理元素的删除和恢复
 */

class ElementDeleter {
  constructor(pageUrl) {
    this.pageUrl = pageUrl;
    this.deletedElements = new Map(); // element -> placeholder
    this.placeholders = new Map(); // placeholder -> original element info
  }
  
  /**
   * 删除元素
   * @param {Element} element - 目标元素
   */
  async deleteElement(element) {
    if (!element) return;
    
    // 创建占位标记
    const placeholder = this.createPlaceholder(element);
    
    // 生成选择器
    const selector = SelectorGenerator.generate(element);
    const description = SelectorGenerator.generateDescription(element);
    
    // 创建修改记录
    const modification = {
      id: this.generateId(),
      selector: selector,
      elementDescription: description,
      originalContent: element.outerHTML,
      newContent: '',
      type: 'delete',
      deleted: false,
      placeholderSelector: null, // 将在渲染占位符后设置
      createdAt: Date.now()
    };
    
    // 隐藏原元素，插入占位符
    element.style.display = 'none';
    element.setAttribute('data-prt-deleted', 'true');
    
    const parent = element.parentNode;
    if (placeholder && parent) {
      parent.insertBefore(placeholder, element.nextSibling);
      this.deletedElements.set(element, placeholder);
      
      // 更新占位符选择器
      const placeholderSelector = SelectorGenerator.generate(placeholder);
      modification.placeholderSelector = placeholderSelector;
      this.placeholders.set(placeholder, {
        element,
        modification
      });
    }
    
    // 保存到存储
    await StorageAdapter.addModification(this.pageUrl, modification);
    
    // 通知数据更新
    this.notifyDataUpdated();
  }
  
  /**
   * 创建占位标记
   * @param {Element} element - 原元素
   * @returns {Element} 占位标记
   */
  createPlaceholder(element) {
    const placeholder = document.createElement('span');
    placeholder.className = 'prt-deleted-placeholder';
    
    const tagName = element.tagName.toLowerCase();
    const text = element.textContent?.trim().substring(0, 30) || '';
    const truncatedText = text.length >= 30 ? text + '...' : text;
    
    placeholder.innerHTML = `
      ${tagName.toUpperCase()} - "${this.escapeHtml(truncatedText)}"
      <span class="prt-placeholder-actions">
        <button class="prt-restore-btn">恢复</button>
        <button class="prt-permanent-delete-btn">永久删除</button>
      </span>
    `;
    
    // 绑定恢复事件
    const restoreBtn = placeholder.querySelector('.prt-restore-btn');
    restoreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.restoreElement(placeholder);
    });
    
    // 绑定永久删除事件
    const deleteBtn = placeholder.querySelector('.prt-permanent-delete-btn');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.permanentDelete(placeholder);
    });
    
    return placeholder;
  }
  
  /**
   * 恢复元素
   * @param {Element} placeholder - 占位标记
   */
  async restoreElement(placeholder) {
    const info = this.placeholders.get(placeholder);
    if (!info) return;
    
    const { element, modification } = info;
    
    // 显示原元素
    element.style.display = '';
    element.removeAttribute('data-prt-deleted');
    
    // 移除占位符
    placeholder.remove();
    this.deletedElements.delete(element);
    this.placeholders.delete(placeholder);
    
    // 更新修改记录
    modification.deleted = true;
    await StorageAdapter.updateModification(this.pageUrl, modification.id, { deleted: true });
    
    // 通知数据更新
    this.notifyDataUpdated();
  }
  
  /**
   * 永久删除
   * @param {Element} placeholder - 占位标记
   */
  async permanentDelete(placeholder) {
    const info = this.placeholders.get(placeholder);
    if (!info) return;
    
    const { modification } = info;
    
    // 移除占位符
    placeholder.remove();
    this.placeholders.delete(placeholder);
    
    // 从存储中删除修改记录
    await StorageAdapter.removeModification(this.pageUrl, modification.id);
    
    // 通知数据更新
    this.notifyDataUpdated();
  }
  
  /**
   * 恢复所有删除的元素
   * @param {Array} modifications - 修改列表
   */
  async restoreAllDeleted(modifications) {
    for (const mod of modifications) {
      if (mod.type === 'delete' && !mod.deleted) {
        const element = SelectorGenerator.findElement(mod.selector);
        if (element && element.getAttribute('data-prt-deleted') === 'true') {
          element.style.display = '';
          element.removeAttribute('data-prt-deleted');
        }
        
        // 移除占位符
        if (mod.placeholderSelector) {
          const placeholder = SelectorGenerator.findElement(mod.placeholderSelector);
          if (placeholder) {
            placeholder.remove();
          }
        }
      }
    }
  }
  
  /**
   * 生成唯一 ID
   * @returns {string} UUID
   */
  generateId() {
    return 'delete_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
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
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ElementDeleter;
}
