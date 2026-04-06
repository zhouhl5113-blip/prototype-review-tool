/**
 * ImportExport.js
 * 数据导入导出工具
 */

class ImportExport {
  /**
   * 导出数据为 JSON 文件
   * @param {Object} data - 要导出的数据
   * @param {string} filename - 文件名
   */
  static exportData(data, filename = null) {
    if (!filename) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      filename = `prototype-review-${timestamp}.json`;
    }
    
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    // 创建下载链接
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // 清理 URL
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);
  }
  
  /**
   * 从文件导入数据
   * @returns {Promise<Object>} 导入的数据
   */
  static async importData() {
    return new Promise((resolve, reject) => {
      // 创建文件输入
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) {
          reject(new Error('未选择文件'));
          return;
        }
        
        const reader = new FileReader();
        
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target.result);
            
            // 验证数据格式
            if (!this.validateData(data)) {
              reject(new Error('无效的數據格式'));
              return;
            }
            
            resolve(data);
          } catch (error) {
            reject(new Error('JSON 解析失败：' + error.message));
          }
        };
        
        reader.onerror = () => {
          reject(new Error('文件读取失败'));
        };
        
        reader.readAsText(file);
      };
      
      input.click();
    });
  }
  
  /**
   * 验证数据格式
   * @param {Object} data - 要验证的数据
   * @returns {boolean} 是否有效
   */
  static validateData(data) {
    // 检查版本
    if (!data.version) {
      return false;
    }
    
    // 检查页面数据
    if (!data.pages || typeof data.pages !== 'object') {
      return false;
    }
    
    // 验证每个页面的数据结构
    for (const [pageUrl, pageData] of Object.entries(data.pages)) {
      if (!this.validatePageData(pageData)) {
        return false;
      }
    }
    
    return true;
  }
  
  /**
   * 验证页面数据
   * @param {Object} pageData - 页面数据
   * @returns {boolean} 是否有效
   */
  static validatePageData(pageData) {
    // 检查必要字段
    if (typeof pageData !== 'object') {
      return false;
    }
    
    // 检查评论数组
    if (pageData.comments && !Array.isArray(pageData.comments)) {
      return false;
    }
    
    // 检查修改数组
    if (pageData.modifications && !Array.isArray(pageData.modifications)) {
      return false;
    }
    
    // 验证每条评论
    if (pageData.comments) {
      for (const comment of pageData.comments) {
        if (!this.validateComment(comment)) {
          return false;
        }
      }
    }
    
    // 验证每条修改
    if (pageData.modifications) {
      for (const modification of pageData.modifications) {
        if (!this.validateModification(modification)) {
          return false;
        }
      }
    }
    
    return true;
  }
  
  /**
   * 验证评论对象
   * @param {Object} comment - 评论对象
   * @returns {boolean} 是否有效
   */
  static validateComment(comment) {
    return (
      typeof comment === 'object' &&
      comment.id &&
      typeof comment.selector === 'string' &&
      typeof comment.content === 'string' &&
      comment.createdAt
    );
  }
  
  /**
   * 验证修改对象
   * @param {Object} modification - 修改对象
   * @returns {boolean} 是否有效
   */
  static validateModification(modification) {
    return (
      typeof modification === 'object' &&
      modification.id &&
      typeof modification.selector === 'string' &&
      modification.type &&
      modification.createdAt
    );
  }
  
  /**
   * 生成导出文件名
   * @param {string} pageTitle - 页面标题
   * @returns {string} 文件名
   */
  static generateFilename(pageTitle) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeTitle = pageTitle
      ? pageTitle.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '-').substring(0, 50)
      : 'prototype';
    
    return `${safeTitle}-${timestamp}.json`;
  }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ImportExport;
}
