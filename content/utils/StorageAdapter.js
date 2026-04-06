/**
 * StorageAdapter.js
 * Chrome Storage 数据管理适配器
 */

class StorageAdapter {
  /**
   * 获取页面数据
   * @param {string} pageUrl - 页面 URL
   * @returns {Promise<Object>} 页面数据
   */
  static async getPageData(pageUrl) {
    return new Promise((resolve) => {
      chrome.storage.local.get(['pageData'], (result) => {
        const pageData = result.pageData || {};
        const data = pageData[pageUrl] || {
          comments: [],
          modifications: [],
          lastUpdated: Date.now()
        };
        resolve(data);
      });
    });
  }
  
  /**
   * 保存页面数据
   * @param {string} pageUrl - 页面 URL
   * @param {Object} data - 页面数据
   */
  static async savePageData(pageUrl, data) {
    return new Promise((resolve) => {
      chrome.storage.local.get(['pageData'], (result) => {
        const pageData = result.pageData || {};
        pageData[pageUrl] = {
          ...data,
          lastUpdated: Date.now()
        };
        
        chrome.storage.local.set({ pageData }, () => {
          resolve();
        });
      });
    });
  }
  
  /**
   * 添加评论
   * @param {string} pageUrl - 页面 URL
   * @param {Object} comment - 评论对象
   */
  static async addComment(pageUrl, comment) {
    return new Promise((resolve) => {
      this.getPageData(pageUrl).then((data) => {
        if (!data.comments) data.comments = [];
        data.comments.push(comment);
        this.savePageData(pageUrl, data).then(resolve);
      });
    });
  }
  
  /**
   * 移除评论
   * @param {string} pageUrl - 页面 URL
   * @param {string} commentId - 评论 ID
   */
  static async removeComment(pageUrl, commentId) {
    return new Promise((resolve) => {
      this.getPageData(pageUrl).then((data) => {
        data.comments = data.comments.filter(c => c.id !== commentId);
        this.savePageData(pageUrl, data).then(resolve);
      });
    });
  }
  
  /**
   * 更新评论
   * @param {string} pageUrl - 页面 URL
   * @param {string} commentId - 评论 ID
   * @param {Object} updates - 更新内容
   */
  static async updateComment(pageUrl, commentId, updates) {
    return new Promise((resolve) => {
      this.getPageData(pageUrl).then((data) => {
        const comment = data.comments.find(c => c.id === commentId);
        if (comment) {
          Object.assign(comment, updates, { updatedAt: Date.now() });
        }
        this.savePageData(pageUrl, data).then(resolve);
      });
    });
  }
  
  /**
   * 添加修改记录
   * @param {string} pageUrl - 页面 URL
   * @param {Object} modification - 修改对象
   */
  static async addModification(pageUrl, modification) {
    return new Promise((resolve) => {
      this.getPageData(pageUrl).then((data) => {
        if (!data.modifications) data.modifications = [];
        data.modifications.push(modification);
        this.savePageData(pageUrl, data).then(resolve);
      });
    });
  }
  
  /**
   * 移除修改记录
   * @param {string} pageUrl - 页面 URL
   * @param {string} modificationId - 修改 ID
   */
  static async removeModification(pageUrl, modificationId) {
    return new Promise((resolve) => {
      this.getPageData(pageUrl).then((data) => {
        data.modifications = data.modifications.filter(m => m.id !== modificationId);
        this.savePageData(pageUrl, data).then(resolve);
      });
    });
  }
  
  /**
   * 更新修改记录
   * @param {string} pageUrl - 页面 URL
   * @param {string} modificationId - 修改 ID
   * @param {Object} updates - 更新内容
   */
  static async updateModification(pageUrl, modificationId, updates) {
    return new Promise((resolve) => {
      this.getPageData(pageUrl).then((data) => {
        const mod = data.modifications.find(m => m.id === modificationId);
        if (mod) {
          Object.assign(mod, updates);
        }
        this.savePageData(pageUrl, data).then(resolve);
      });
    });
  }
  
  /**
   * 获取所有评论
   * @param {string} pageUrl - 页面 URL
   * @returns {Promise<Array>} 评论列表
   */
  static async getComments(pageUrl) {
    const data = await this.getPageData(pageUrl);
    return data.comments || [];
  }
  
  /**
   * 获取所有修改
   * @param {string} pageUrl - 页面 URL
   * @returns {Promise<Array>} 修改列表
   */
  static async getModifications(pageUrl) {
    const data = await this.getPageData(pageUrl);
    return data.modifications || [];
  }
  
  /**
   * 清除页面数据
   * @param {string} pageUrl - 页面 URL
   */
  static async clearPageData(pageUrl) {
    return new Promise((resolve) => {
      chrome.storage.local.get(['pageData'], (result) => {
        const pageData = result.pageData || {};
        delete pageData[pageUrl];
        chrome.storage.local.set({ pageData }, () => {
          resolve();
        });
      });
    });
  }
  
  /**
   * 获取所有页面数据
   * @returns {Promise<Object>} 所有页面数据
   */
  static async getAllData() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['pageData'], (result) => {
        resolve(result.pageData || {});
      });
    });
  }
  
  /**
   * 导出所有数据
   * @returns {Promise<Object>} 导出的数据
   */
  static async exportAllData() {
    const allData = await this.getAllData();
    return {
      version: '1.0',
      exportedAt: Date.now(),
      pages: allData
    };
  }
  
  /**
   * 导入数据
   * @param {Object} importData - 导入的数据
   */
  static async importAllData(importData) {
    if (!importData.version || !importData.pages) {
      throw new Error('无效的导入数据格式');
    }
    
    return new Promise((resolve) => {
      chrome.storage.local.get(['pageData'], (result) => {
        const existingData = result.pageData || {};
        // 合并数据（导入的数据覆盖现有数据）
        const mergedData = {
          ...existingData,
          ...importData.pages
        };
        
        chrome.storage.local.set({ pageData: mergedData }, () => {
          resolve();
        });
      });
    });
  }
  
  /**
   * 获取统计数据
   * @param {string} pageUrl - 页面 URL
   * @returns {Promise<Object>} 统计数据
   */
  static async getStats(pageUrl) {
    const data = await this.getPageData(pageUrl);
    return {
      comments: (data.comments || []).length,
      modifications: (data.modifications || []).length,
      lastUpdated: data.lastUpdated
    };
  }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StorageAdapter;
}
