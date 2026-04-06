/**
 * background.js
 * Background Service Worker - 消息路由和扩展生命周期管理
 */

// 监听扩展安装/更新事件
chrome.runtime.onInstalled.addListener((details) => {
  console.log('[PRT Background] Extension installed/updated:', details.reason);
  
  if (details.reason === 'install') {
    // 首次安装
    console.log('[PRT Background] First installation, welcome!');
  } else if (details.reason === 'update') {
    // 扩展更新
    console.log('[PRT Background] Extension updated from', details.previousVersion);
  }
});

// 监听消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[PRT Background] Message received:', message, 'from:', sender);
  
  // 根据消息类型处理
  switch (message.type) {
    case 'DATA_UPDATED':
      // 数据更新通知，转发给 Popup
      notifyPopup(message);
      sendResponse({ success: true });
      break;
    
    case 'STATS_UPDATED':
      // 统计更新通知，转发给 Popup
      notifyPopup(message);
      sendResponse({ success: true });
      break;
    
    case 'MODE_CHANGED':
      // 模式变化通知，转发给 Popup
      notifyPopup(message);
      sendResponse({ success: true });
      break;
    
    case 'REQUEST_STATS':
      // 请求统计数据，转发给 Content Script
      requestStatsFromContent(sender.tab?.id).then(stats => {
        sendResponse(stats);
      }).catch(error => {
        sendResponse({ error: error.message });
      });
      return true; // 异步响应
    
    case 'GET_ACTIVE_TAB':
      // 获取当前激活的标签页
      getActiveTab().then(tab => {
        sendResponse(tab);
      });
      return true;
    
    default:
      console.warn('[PRT Background] Unknown message type:', message.type);
      sendResponse({ error: 'Unknown message type' });
  }
  
  return false;
});

/**
 * 通知 Popup
 * @param {Object} message - 消息对象
 */
function notifyPopup(message) {
  chrome.runtime.sendMessage(message).catch(() => {
    // Popup 可能未打开，忽略错误
  });
}

/**
 * 从 Content Script 请求统计数据
 * @param {number} tabId - 标签页 ID
 * @returns {Promise<Object>} 统计数据
 */
async function requestStatsFromContent(tabId) {
  if (!tabId) {
    throw new Error('No tab ID');
  }
  
  try {
    const response = await chrome.tabs.sendMessage(tabId, { type: 'GET_STATS' });
    return response;
  } catch (error) {
    console.error('[PRT Background] Error requesting stats:', error);
    return { comments: 0, modifications: 0 };
  }
}

/**
 * 获取当前激活的标签页
 * @returns {Promise<Object>} 标签页信息
 */
async function getActiveTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
  } catch (error) {
    console.error('[PRT Background] Error getting active tab:', error);
    return null;
  }
}

/**
 * 向 Content Script 发送消息
 * @param {number} tabId - 标签页 ID
 * @param {Object} message - 消息对象
 * @returns {Promise<Object>} 响应
 */
async function sendMessageToContent(tabId, message) {
  if (!tabId) {
    throw new Error('No tab ID');
  }
  
  try {
    const response = await chrome.tabs.sendMessage(tabId, message);
    return response;
  } catch (error) {
    console.error('[PRT Background] Error sending message to content:', error);
    throw error;
  }
}

// 监听标签页更新（可选）
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete') {
    console.log('[PRT Background] Tab loaded:', tabId, tab.url);
  }
});

console.log('[PRT Background] Service Worker started');
