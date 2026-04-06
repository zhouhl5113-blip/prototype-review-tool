/**
 * EditorManager.js
 * 编辑器管理器 - 管理编辑模式和相关功能
 */

class EditorManager {
  constructor(pageUrl) {
    this.pageUrl = pageUrl;
    this.isEditMode = false;
    this.highlighter = null;
    this.textEditor = null;
    this.elementDeleter = null;
    this.modeIndicator = null;
  }
  
  /**
   * 初始化
   */
  init() {
    this.highlighter = new ElementHighlighter();
    this.textEditor = new TextEditor(this.pageUrl);
    this.elementDeleter = new ElementDeleter(this.pageUrl);
    
    // 监听元素点击事件
    this.bindElementEvents();
  }
  
  /**
   * 绑定元素事件
   */
  bindElementEvents() {
    // 元素点击编辑
    document.addEventListener('prt-element-click', (e) => {
      if (this.isEditMode && e.detail.element) {
        this.textEditor.enableEditing(e.detail.element);
      }
    });
    
    // 元素删除
    document.addEventListener('prt-element-delete', (e) => {
      if (this.isEditMode && e.detail.element) {
        this.confirmDelete(e.detail.element);
      }
    });
  }
  
  /**
   * 启用编辑模式
   */
  enableEditMode() {
    if (this.isEditMode) return;
    
    this.isEditMode = true;
    
    // 高亮所有可编辑元素
    this.highlighter.highlightAll();
    
    // 显示模式指示器
    this.showModeIndicator();
    
    // 通知状态变化
    this.notifyModeChange(true);
  }
  
  /**
   * 禁用编辑模式
   */
  disableEditMode() {
    if (!this.isEditMode) return;
    
    // 取消当前编辑
    if (this.textEditor.isEditing) {
      this.textEditor.cancelEdit();
    }
    
    this.isEditMode = false;
    
    // 清除所有高亮
    this.highlighter.clearAll();
    
    // 隐藏模式指示器
    this.hideModeIndicator();
    
    // 通知状态变化
    this.notifyModeChange(false);
  }
  
  /**
   * 切换编辑模式
   */
  toggleEditMode() {
    if (this.isEditMode) {
      this.disableEditMode();
    } else {
      this.enableEditMode();
    }
  }
  
  /**
   * 检查是否在编辑模式
   * @returns {boolean}
   */
  isEditMode() {
    return this.isEditMode;
  }
  
  /**
   * 显示模式指示器
   */
  showModeIndicator() {
    if (this.modeIndicator) return;
    
    this.modeIndicator = document.createElement('div');
    this.modeIndicator.className = 'prt-mode-indicator';
    this.modeIndicator.innerHTML = `
      <div class="prt-mode-indicator-header">
        ✏️ 编辑模式
      </div>
      <div class="prt-mode-indicator-tips">
        <ul>
          <li>点击文字可编辑</li>
          <li>悬停显示删除按钮</li>
          <li>按 Esc 退出编辑</li>
        </ul>
      </div>
      <button class="prt-mode-indicator-close">退出编辑模式</button>
    `;
    
    document.body.appendChild(this.modeIndicator);
    
    // 绑定关闭事件
    const closeBtn = this.modeIndicator.querySelector('.prt-mode-indicator-close');
    closeBtn.addEventListener('click', () => {
      this.disableEditMode();
    });
  }
  
  /**
   * 隐藏模式指示器
   */
  hideModeIndicator() {
    if (this.modeIndicator) {
      this.modeIndicator.remove();
      this.modeIndicator = null;
    }
  }
  
  /**
   * 确认删除
   * @param {Element} element - 目标元素
   */
  confirmDelete(element) {
    const tagName = element.tagName.toLowerCase();
    const text = element.textContent?.trim().substring(0, 50) || '';
    
    const dialog = document.createElement('div');
    dialog.className = 'prt-confirm-dialog';
    dialog.innerHTML = `
      <div class="prt-confirm-dialog-content">
        <div class="prt-confirm-dialog-header">
          ⚠️ 确认删除
        </div>
        <div class="prt-confirm-dialog-body">
          确定要删除这个${tagName}元素吗？<br>
          ${text ? `"${text}"` : ''}
        </div>
        <div class="prt-confirm-dialog-footer">
          <button class="prt-btn prt-btn-cancel">取消</button>
          <button class="prt-btn prt-btn-danger">删除</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(dialog);
    
    // 绑定事件
    const cancelBtn = dialog.querySelector('.prt-btn-cancel');
    const deleteBtn = dialog.querySelector('.prt-btn-danger');
    
    const closeDialog = () => {
      dialog.remove();
    };
    
    cancelBtn.addEventListener('click', closeDialog);
    
    deleteBtn.addEventListener('click', () => {
      this.elementDeleter.deleteElement(element);
      closeDialog();
    });
    
    // 点击外部关闭
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        closeDialog();
      }
    });
  }
  
  /**
   * 通知模式变化
   * @param {boolean} isEdit - 是否编辑模式
   */
  notifyModeChange(isEdit) {
    chrome.runtime.sendMessage({
      type: 'MODE_CHANGED',
      isEditMode: isEdit,
      pageUrl: this.pageUrl
    });
  }
  
  /**
   * 恢复所有修改
   * @param {Array} modifications - 修改列表
   */
  async restoreModifications(modifications) {
    // 恢复文本修改
    const textMods = modifications.filter(m => m.type === 'text');
    await this.textEditor.restoreAllModifications(textMods);
    
    // 恢复删除元素
    const deleteMods = modifications.filter(m => m.type === 'delete');
    await this.elementDeleter.restoreAllDeleted(deleteMods);
  }
  
  /**
   * 销毁管理器
   */
  destroy() {
    this.disableEditMode();
    this.highlighter = null;
    this.textEditor = null;
    this.elementDeleter = null;
  }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EditorManager;
}
