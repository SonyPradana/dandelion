/**
 * Creates the debug toggle button.
 * @returns {HTMLButtonElement}
 */
export function debugButton() {
  const debugToggle = document.createElement('button');
  debugToggle.id = 'dandelion-debug-toggle';
  debugToggle.textContent = '';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', '#fbbf24');
  svg.setAttribute('stroke-width', '2');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  );
  svg.appendChild(path);
  debugToggle.appendChild(svg);
  debugToggle.style.cssText = `
      padding: 0.3rem 0.75rem;
      background: rgba(255, 255, 255, 0.8);
      color: #171717;
      border: 1px solid rgba(0, 0, 0, 0.1);
      border-radius: 8px;
      font-size: 0.875rem;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      transition: all 0.2s ease-in-out;
      pointer-events: auto;
    `;

  /**
   * Updates the button state.
   * @param {boolean} isDimmed
   */
  debugToggle.setDimmed = (isDimmed) => {
    if (isDimmed) {
      debugToggle.classList.add('dandelion-dimmed');
    } else {
      debugToggle.classList.remove('dandelion-dimmed');
    }
  };

  debugToggle.reset = () => {
    debugToggle.classList.remove('dandelion-dimmed');
  };

  debugToggle.addEventListener('mousedown', () => {
    if (debugToggle.classList.contains('dandelion-dimmed')) return;
    debugToggle.style.transform = 'scale(0.95)';
  });

  debugToggle.addEventListener('mouseup', () => {
    debugToggle.style.transform = 'scale(1)';
  });

  return debugToggle;
}
