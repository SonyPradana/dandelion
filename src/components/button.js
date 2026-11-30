/**
 * Creates a button element with specific styling and interaction effects if it doesn't already exist
 * @param {string} id - The ID to be assigned to the button element
 * @returns {HTMLButtonElement|undefined}
 */
export function button(id) {
  if (document.querySelector(`#${id}`)) {
    return;
  }

  const styleId = 'dandelion-component-states';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      .dandelion-running {
        opacity: 0.5 !important;
        cursor: not-allowed !important;
        filter: grayscale(1) !important;
        pointer-events: none !important;
      }
      .dandelion-dimmed {
        opacity: 0.3 !important;
        cursor: not-allowed !important;
        pointer-events: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  const tombol = document.createElement('button');
  tombol.id = id;
  tombol.setAttribute('aria-label', 'Trigger automation');
  tombol.textContent = '';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  const path1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path1.setAttribute('d', 'm5 12h14');
  const path2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path2.setAttribute('d', 'm12 5l7 7-7 7');
  svg.appendChild(path1);
  svg.appendChild(path2);
  tombol.appendChild(svg);
  tombol.style.cssText = `
      padding: 0.75rem 1.25rem;
      background: rgb(253, 255, 153);
      color: #171717;
      border: 1px solid rgba(0, 0, 0, 0.1);
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      transition: all 0.2s ease-in-out;
      pointer-events: auto;
    `;

  /**
   * Updates the button running state.
   * @param {boolean} isRunning
   */
  tombol.setRunning = (isRunning) => {
    if (isRunning) {
      tombol.classList.add('dandelion-running');
    } else {
      tombol.classList.remove('dandelion-running');
    }
  };

  /**
   * Dimmed state when other automation is running.
   * @param {boolean} isDimmed
   */
  tombol.setDimmed = (isDimmed) => {
    if (isDimmed) {
      tombol.classList.add('dandelion-dimmed');
    } else {
      tombol.classList.remove('dandelion-dimmed');
    }
  };

  tombol.reset = () => {
    tombol.classList.remove('dandelion-running', 'dandelion-dimmed');
  };

  tombol.addEventListener('mousedown', () => {
    if (
      tombol.classList.contains('dandelion-running') ||
      tombol.classList.contains('dandelion-dimmed')
    )
      return;
    tombol.style.transform = 'scale(0.95)';
  });

  tombol.addEventListener('mouseup', () => {
    tombol.style.transform = 'scale(1)';
  });

  return tombol;
}
