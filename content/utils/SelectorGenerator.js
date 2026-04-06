/**
 * SelectorGenerator.js
 * 生成稳定的 CSS 选择器和 XPath，用于元素定位
 */

class SelectorGenerator {
  /**
   * 为元素生成选择器
   * @param {Element} element - 目标元素
   * @returns {string} CSS 选择器
   */
  static generate(element) {
    if (!element) return null;
    
    // 1. 优先使用 ID
    if (element.id && element.id.trim() !== '') {
      return `#${element.id}`;
    }
    
    // 2. 使用独特的 class
    if (element.className) {
      const classes = typeof element.className === 'string' 
        ? element.className.split(' ').filter(c => c.trim())
        : Array.from(element.classList);
      
      if (classes.length > 0) {
        // 尝试使用第一个 class
        const selector = `${element.tagName.toLowerCase()}.${classes[0]}`;
        const elements = document.querySelectorAll(selector);
        if (elements.length === 1) {
          return selector;
        }
        
        // 如果不够独特，添加更多 class
        if (classes.length > 1) {
          const multiClassSelector = `${element.tagName.toLowerCase()}.${classes.join('.')}`;
          const multiElements = document.querySelectorAll(multiClassSelector);
          if (multiElements.length === 1) {
            return multiClassSelector;
          }
        }
      }
    }
    
    // 3. 使用 nth-child 路径
    return this.generatePath(element);
  }
  
  /**
   * 生成 DOM 路径选择器
   * @param {Element} element - 目标元素
   * @returns {string} CSS 路径选择器
   */
  static generatePath(element) {
    const path = [];
    let current = element;
    
    while (current && current.nodeType === Node.ELEMENT_NODE) {
      let selector = current.tagName.toLowerCase();
      
      // 如果有 ID，使用 ID 并结束
      if (current.id && current.id.trim() !== '') {
        selector = `#${current.id}`;
        path.unshift(selector);
        break;
      }
      
      // 添加 nth-child
      const parent = current.parentNode;
      if (parent) {
        const siblings = Array.from(parent.children).filter(
          sibling => sibling.tagName === current.tagName
        );
        
        if (siblings.length > 1) {
          const index = siblings.indexOf(current) + 1;
          selector += `:nth-child(${index})`;
        }
      }
      
      path.unshift(selector);
      current = current.parentNode;
    }
    
    return path.join(' > ');
  }
  
  /**
   * 生成 XPath
   * @param {Element} element - 目标元素
   * @returns {string} XPath
   */
  static generateXPath(element) {
    if (!element) return null;
    
    const parts = [];
    let current = element;
    
    while (current && current.nodeType === Node.ELEMENT_NODE) {
      let index = 0;
      let hasSameTagSiblings = false;
      
      // 计算在同名兄弟元素中的位置
      for (let sibling = current.previousSibling; sibling; sibling = sibling.previousSibling) {
        if (sibling.nodeType === Node.ELEMENT_NODE && sibling.tagName === current.tagName) {
          index++;
          hasSameTagSiblings = true;
        }
      }
      
      // 检查是否有后续同名兄弟元素
      for (let sibling = current.nextSibling; sibling; sibling = sibling.nextSibling) {
        if (sibling.nodeType === Node.ELEMENT_NODE && sibling.tagName === current.tagName) {
          hasSameTagSiblings = true;
          break;
        }
      }
      
      const tagName = current.tagName.toLowerCase();
      const predicate = hasSameTagSiblings ? `[${index + 1}]` : '';
      parts.unshift(`${tagName}${predicate}`);
      
      current = current.parentNode;
    }
    
    return parts.length ? '/' + parts.join('/') : null;
  }
  
  /**
   * 根据选择器查找元素
   * @param {string} selector - CSS 选择器或 XPath
   * @returns {Element|null} 找到的元素或 null
   */
  static findElement(selector) {
    if (!selector) return null;
    
    // 尝试作为 CSS 选择器
    try {
      const element = document.querySelector(selector);
      if (element) {
        return element;
      }
    } catch (e) {
      // 不是有效的 CSS 选择器
    }
    
    // 尝试作为 XPath
    if (selector.startsWith('/')) {
      try {
        const result = document.evaluate(
          selector,
          document,
          null,
          XPathResult.FIRST_ORDERED_NODE_TYPE,
          null
        );
        return result.singleNodeValue;
      } catch (e) {
        // XPath 解析失败
      }
    }
    
    return null;
  }
  
  /**
   * 生成元素描述（用于模糊匹配）
   * @param {Element} element - 目标元素
   * @returns {string} 元素描述
   */
  static generateDescription(element) {
    if (!element) return '';
    
    const tagName = element.tagName.toLowerCase();
    const id = element.id || '';
    const className = typeof element.className === 'string' 
      ? element.className 
      : Array.from(element.classList).join(' ');
    const text = element.textContent?.trim().substring(0, 50) || '';
    
    const parts = [];
    parts.push(tagName.toUpperCase());
    if (id) parts.push(`#${id}`);
    if (className) parts.push(`.${className.split(' ')[0]}`);
    if (text) parts.push(`"${text}"`);
    
    return parts.join(' - ');
  }
  
  /**
   * 获取元素的位置信息
   * @param {Element} element - 目标元素
   * @returns {Object} 位置信息 {x, y, width, height}
   */
  static getPosition(element) {
    if (!element) return null;
    
    const rect = element.getBoundingClientRect();
    return {
      x: rect.left + window.scrollX,
      y: rect.top + window.scrollY,
      width: rect.width,
      height: rect.height
    };
  }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SelectorGenerator;
}
