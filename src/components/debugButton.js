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
  const paths = [
    'M12 20v-9',
    'M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z',
    'M14.12 3.88 16 2',
    'M21 21a4 4 0 0 0-3.81-4',
    'M21 5a4 4 0 0 1-3.55 3.97',
    'M22 13h-4',
    'M3 21a4 4 0 0 1 3.81-4',
    'M3 5a4 4 0 0 0 3.55 3.97',
    'M6 13H2',
    'm8 2 1.88 1.88',
    'M9 7.13V6a3 3 0 1 1 6 0v1.13',
  ];
  for (const d of paths) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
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
