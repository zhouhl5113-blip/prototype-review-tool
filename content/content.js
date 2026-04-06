/**
 * content.js
 * Content Script 入口文件
 */

// 全局应用状态
const appState = {
  pageUrl: null,
  isEditMode: false,
  commentManager: null,
  editorManager: null,
  isInitialized: false
};

/**
 * 初始化
 */
async function init() {
  if (appState.isInitialized) return;
  
  // 获取页面 URL
  appState.pageUrl = getPageUrl();
  
  console.log('[PRT] Initializing on page:', appState.pageUrl);
  
  // 创建评论管理器
  appState.commentManager = new CommentManager(appState.pageUrl);
  await appState.commentManager.init();
  
  // 创建编辑器管理器
  appState.editorManager = new EditorManager(appState.pageUrl);
  appState.editorManager.init();
  
  // 加载并恢复已有修改
  await loadAndRestoreData();
  
  // 设置消息监听
  setupMessageListener();
  
  appState.isInitialized = true;
  
  console.log('[PRT] Initialization complete');
}

/**
 * 获取页面 URL（用于存储键）
 * @returns {string} 页面标识
 */
function getPageUrl() {
  // 对于本地文件，使用完整路径
  if (window.location.protocol === 'file:') {
    return window.location.href;
  }
  
  // 对于 HTTP/HTTPS，使用域名 + 路径
  return window.location.origin + window.location.pathname;
}

/**
 * 加载并恢复数据
 */
async function loadAndRestoreData() {
  try {
    const data = await StorageAdapter.getPageData(appState.pageUrl);
    
    // 恢复修改
    if (data.modifications && data.modifications.length > 0) {
      await appState.editorManager.restoreModifications(data.modifications);
    }
    
    console.log('[PRT] Data loaded:', {
      comments: data.comments?.length || 0,
      modifications: data.modifications?.length || 0
    });
  } catch (error) {
    console.error('[PRT] Error loading data:', error);
  }
}

/**
 * 设置消息监听
 */
function setupMessageListener() {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('[PRT] Message received:', message);
    
    switch (message.type) {
      case 'TOGGLE_MODE':
        // 切换编辑模式
        if (appState.editorManager) {
          appState.editorManager.toggleEditMode();
          sendResponse({
            success: true,
            isEditMode: appState.editorManager.isEditMode()
          });
        }
        break;
      
      case 'APPLY_MODE':
        // 应用指定模式
        if (appState.editorManager) {
          if (message.mode === 'edit') {
            appState.editorManager.enableEditMode();
          } else {
            appState.editorManager.disableEditMode();
          }
          sendResponse({
            success: true,
            isEditMode: appState.editorManager.isEditMode()
          });
        }
        break;
      
      case 'LOAD_DATA':
        // 重新加载数据
        loadAndRestoreData().then(() => {
          sendResponse({ success: true });
        });
        return true; // 异步响应
      
      case 'EXPORT_DATA':
        // 导出数据
        exportPageData().then(() => {
          sendResponse({ success: true });
        });
        return true;
      
      case 'IMPORT_DATA':
        // 导入数据
        importPageData(message.data).then(() => {
          sendResponse({ success: true });
        });
        return true;
      
      case 'GET_STATS':
        // 获取统计
        getStats().then(stats => {
          sendResponse(stats);
        });
        return true;
      
      default:
        console.warn('[PRT] Unknown message type:', message.type);
    }
    
    return false;
  });
}

/**
 * 导出页面数据
 */
async function exportPageData() {
  try {
    const data = await StorageAdapter.getPageData(appState.pageUrl);
    const pageTitle = document.title || 'prototype';
    const filename = ImportExport.generateFilename(pageTitle);
    
    const exportData = {
      version: '1.0',
      exportedAt: Date.now(),
      pageTitle: pageTitle,
      pageUrl: appState.pageUrl,
      comments: data.comments || [],
      modifications: data.modifications || []
    };
    
    ImportExport.exportData(exportData, filename);
    
    console.log('[PRT] Data exported');
  } catch (error) {
    console.error('[PRT] Error exporting data:', error);
  }
}

/**
 * 导入页面数据
 * @param {Object} data - 导入的数据
 */
async function importPageData(data) {
  try {
    // 验证数据
    if (!ImportExport.validateData(data)) {
      throw new Error('Invalid data format');
    }
    
    // 找到当前页面的数据
    const pageData = data.pages?.[appState.pageUrl];
    if (!pageData) {
      throw new Error('No data for current page');
    }
    
    // 保存到存储
    await StorageAdapter.savePageData(appState.pageUrl, pageData);
    
    // 重新加载
    if (appState.commentManager) {
      await appState.commentManager.loadComments();
      appState.commentManager.renderAllComments();
    }
    
    if (appState.editorManager) {
      await appState.editorManager.restoreModifications(pageData.modifications || []);
    }
    
    console.log('[PRT] Data imported');
  } catch (error) {
    console.error('[PRT] Error importing data:', error);
    throw error;
  }
}

/**
 * 获取统计数据
 * @returns {Promise<Object>} 统计数据
 */
async function getStats() {
  try {
    const stats = await StorageAdapter.getStats(appState.pageUrl);
    return stats;
  } catch (error) {
    console.error('[PRT] Error getting stats:', error);
    return { comments: 0, modifications: 0 };
  }
}

/**
 * 发送数据更新通知
 */
function notifyDataUpdated() {
  getStats().then(stats => {
    chrome.runtime.sendMessage({
      type: 'STATS_UPDATED',
      pageUrl: appState.pageUrl,
      stats
    });
  });
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// 导出函数（用于调试）
window.PRT = {
  getState: () => appState,
  exportData: exportPageData,
  getStats: getStats
};
