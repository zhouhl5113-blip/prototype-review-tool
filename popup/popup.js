/**
 * popup.js
 * Popup 界面逻辑
 */

// 状态
const state = {
  currentMode: 'view',
  currentTabId: null,
  stats: {
    comments: 0,
    modifications: 0
  }
};

/**
 * 初始化
 */
async function init() {
  console.log('[PRT Popup] Initializing...');
  
  // 获取当前标签页
  await getCurrentTab();
  
  // 绑定事件
  bindEvents();
  
  // 加载统计信息
  await loadStats();
  
  // 监听消息
  setupMessageListener();
  
  console.log('[PRT Popup] Initialization complete');
}

/**
 * 获取当前标签页
 */
async function getCurrentTab() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_ACTIVE_TAB' });
    state.currentTabId = response?.id;
    console.log('[PRT Popup] Current tab:', state.currentTabId);
  } catch (error) {
    console.error('[PRT Popup] Error getting current tab:', error);
  }
}

/**
 * 绑定事件
 */
function bindEvents() {
  // 模式切换
  const modeRadios = document.querySelectorAll('input[name="mode"]');
  modeRadios.forEach(radio => {
    radio.addEventListener('change', handleModeChange);
  });
  
  // 导出按钮
  const exportBtn = document.getElementById('export-btn');
  exportBtn.addEventListener('click', handleExport);
  
  // 导入按钮
  const importBtn = document.getElementById('import-btn');
  importBtn.addEventListener('click', handleImport);
  
  // 页脚菜单（预留）
  const footerItems = document.querySelectorAll('.footer-item');
  footerItems.forEach(item => {
    item.addEventListener('click', () => {
      alert('功能开发中...');
    });
  });
}

/**
 * 处理模式切换
 * @param {Event} e - 事件对象
 */
async function handleModeChange(e) {
  const mode = e.target.value;
  state.currentMode = mode;
  
  console.log('[PRT Popup] Mode changed to:', mode);
  
  try {
    const response = await chrome.tabs.sendMessage(state.currentTabId, {
      type: 'APPLY_MODE',
      mode: mode
    });
    
    console.log('[PRT Popup] Mode applied:', response);
  } catch (error) {
    console.error('[PRT Popup] Error applying mode:', error);
    alert('请确保当前页面已加载插件');
  }
}

/**
 * 处理导出
 */
async function handleExport() {
  console.log('[PRT Popup] Exporting data...');
  
  try {
    await chrome.tabs.sendMessage(state.currentTabId, {
      type: 'EXPORT_DATA'
    });
    
    console.log('[PRT Popup] Export successful');
    showNotification('导出成功！');
  } catch (error) {
    console.error('[PRT Popup] Error exporting:', error);
    alert('导出失败，请确保当前页面已加载插件');
  }
}

/**
 * 处理导入
 */
async function handleImport() {
  console.log('[PRT Popup] Importing data...');
  
  // 创建文件输入
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  
  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        try {
          const data = JSON.parse(event.target.result);
          
          // 发送到 Content Script
          await chrome.tabs.sendMessage(state.currentTabId, {
            type: 'IMPORT_DATA',
            data: data
          });
          
          console.log('[PRT Popup] Import successful');
          showNotification('导入成功！');
          
          // 刷新统计
          await loadStats();
        } catch (error) {
          console.error('[PRT Popup] Error parsing JSON:', error);
          alert('文件格式错误');
        }
      };
      
      reader.readAsText(file);
    } catch (error) {
      console.error('[PRT Popup] Error importing:', error);
      alert('导入失败');
    }
  };
  
  input.click();
}

/**
 * 加载统计信息
 */
async function loadStats() {
  try {
    const stats = await chrome.tabs.sendMessage(state.currentTabId, {
      type: 'GET_STATS'
    });
    
    updateStats(stats);
  } catch (error) {
    console.error('[PRT Popup] Error loading stats:', error);
    updateStats({ comments: 0, modifications: 0 });
  }
}

/**
 * 更新统计显示
 * @param {Object} stats - 统计数据
 */
function updateStats(stats) {
  state.stats = stats;
  
  const commentsEl = document.getElementById('comments-count');
  const modificationsEl = document.getElementById('modifications-count');
  
  commentsEl.textContent = stats.comments || 0;
  modificationsEl.textContent = stats.modifications || 0;
  
  // 动画效果
  commentsEl.classList.add('success');
  modificationsEl.classList.add('success');
  
  setTimeout(() => {
    commentsEl.classList.remove('success');
    modificationsEl.classList.remove('success');
  }, 300);
}

/**
 * 设置消息监听
 */
function setupMessageListener() {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('[PRT Popup] Message received:', message);
    
    switch (message.type) {
      case 'STATS_UPDATED':
        // 更新统计
        if (message.stats) {
          updateStats(message.stats);
        }
        break;
      
      case 'MODE_CHANGED':
        // 更新模式
        if (message.isEditMode !== undefined) {
          const radio = document.querySelector(`input[name="mode"][value="${message.isEditMode ? 'edit' : 'view'}"]`);
          if (radio) {
            radio.checked = true;
            state.currentMode = message.isEditMode ? 'edit' : 'view';
          }
        }
        break;
    }
    
    sendResponse({ success: true });
    return false;
  });
}

/**
 * 显示通知
 * @param {string} message - 通知消息
 */
function showNotification(message) {
  // 简单的通知实现
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    background: #4CAF50;
    color: white;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 13px;
    z-index: 1000;
    animation: slideDown 0.3s ease;
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 2000);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
