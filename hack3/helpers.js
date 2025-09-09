// helpers.js
// Small DOM utilities

/**
 * Create an element with optional class and text
 * @param {string} tag
 * @param {string} cls
 * @param {string} text
 * @returns {HTMLElement}
 */
function createEl(tag, cls = '', text = '') {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
