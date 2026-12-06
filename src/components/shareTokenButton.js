import { h } from '../utils/dom';

/**
 * Builds a 14px Lucide icon that inherits the button colour.
 * @param {string} content - Inner SVG markup.
 * @returns {SVGElement}
 */
function createIcon(content) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const doc = new DOMParser().parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg">${content}</svg>`,
    'image/svg+xml',
  );
  svg.append(...doc.documentElement.children);
  return svg;
}

/**
 * Creates the "Terapkan" button for applying a token from a share page.
 * Disabled by default and only enabled after the token has been pre-verified.
 * @returns {HTMLButtonElement}
 */
export function shareTokenButton() {
  const styleId = 'dandelion-share-token-style';
  if (!document.getElementById(styleId)) {
    document.head.appendChild(
      h('style', {
        id: styleId,
        textContent: `
      #dandelion-share-token-apply:disabled {
        opacity: 0.4;
        cursor: not-allowed;
        filter: grayscale(1);
      }
      #dandelion-share-token-apply:not(:disabled) {
        animation: dandelion-glow 2s ease-in-out infinite;
      }
      @keyframes dandelion-glow {
        0%, 100% {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1), 0 0 0 0 rgba(34, 197, 94, 0.5);
        }
        50% {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1), 0 0 18px 4px rgba(34, 197, 94, 0.45);
        }
      }
        .dandelion-running {
          opacity: 0.5 !important;
          cursor: not-allowed !important;
          filter: grayscale(1) !important;
          pointer-events: none !important;
          animation: none !important;
        }
      `,
      }),
    );
  }

  const baseStyle = `
    padding: 0.5rem 1rem;
    background: rgba(255, 255, 255, 0.85);
    color: #15803d;
    border: 1px solid rgba(34, 197, 94, 0.4);
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition: all 0.2s ease-in-out;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    pointer-events: auto;
  `;

  const btn = h('button', {
    id: 'dandelion-share-token-apply',
    title: 'Terapkan token share',
    disabled: true,
    style: baseStyle,
  });
  const icon = createIcon(
    '<path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09"/><path d="M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05"/>',
  );
  const label = document.createElement('span');
  label.textContent = 'Terapkan';
  btn.append(icon, label);

  /**
   * Enables or disables the button.
   * @param {boolean} enabled
   */
  btn.setEnabled = (enabled) => {
    btn.disabled = !enabled;
  };

  /**
   * Toggles the running state while applying.
   * @param {boolean} running
   */
  btn.setRunning = (running) => {
    btn.classList.toggle('dandelion-running', running);
  };

  btn.reset = () => {
    btn.disabled = true;
    btn.classList.remove('dandelion-running');
  };

  return btn;
}
