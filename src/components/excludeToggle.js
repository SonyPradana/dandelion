const EXCLUDE_TOGGLE_CLASS = 'dandelion-exclude-toggle';

/**
 * Builds a 12px Lucide icon that inherits the toggle colour.
 * @param {string} content - Inner SVG markup.
 * @returns {SVGElement}
 */
function createIcon(content) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.verticalAlign = 'middle';
  const doc = new DOMParser().parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg">${content}</svg>`,
    'image/svg+xml',
  );
  svg.append(...doc.documentElement.children);
  return svg;
}

const REMOVE_ICON = '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>';

const ADD_ICON = '<path d="M5 12h14"/><path d="M12 5v14"/>';

const PENDING_ICON =
  '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>';

const WARNING_ICON =
  '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>';

let stylesInitialized = false;

function initializeStyles() {
  if (stylesInitialized) return;

  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    .${EXCLUDE_TOGGLE_CLASS} {
      cursor: pointer;
      font-size: 0.6875rem;
      font-family: 'SF Mono', 'Monaco', 'Consolas', monospace;
      font-weight: 500;
      line-height: 1.2;
      background-color: transparent;
      color: #525252;
      padding: 0 4px;
      border-radius: 3px;
      flex-shrink: 0;
      transition: opacity 0.2s ease;
    }

    .${EXCLUDE_TOGGLE_CLASS}:hover {
      background-color: rgba(0, 0, 0, 0.12);
    }

    .${EXCLUDE_TOGGLE_CLASS}:focus {
      outline: 2px solid #161616;
      outline-offset: 1px;
    }

    .${EXCLUDE_TOGGLE_CLASS}.loading {
      opacity: 0.5;
      pointer-events: none;
    }
  `;
  document.head.appendChild(styleSheet);
  stylesInitialized = true;
}

function updateToggleState(toggleElement, isExcluded) {
  toggleElement.replaceChildren(createIcon(isExcluded ? REMOVE_ICON : ADD_ICON));
  toggleElement.setAttribute(
    'aria-label',
    isExcluded ? 'Include this question' : 'Exclude this question',
  );
}

/**
 * Creates an exclude toggle button element.
 * @param {string} identifier
 * @param {Object} [options]
 * @param {boolean} [options.initialExcluded]
 * @param {(id: string) => Promise<boolean>} [options.onToggle] - Async fn that toggles and returns new state
 * @returns {HTMLSpanElement}
 */
export function createExcludeToggle(identifier, { initialExcluded, onToggle } = {}) {
  initializeStyles();

  const toggleEl = document.createElement('span');
  toggleEl.className = EXCLUDE_TOGGLE_CLASS;
  toggleEl.setAttribute('role', 'button');
  toggleEl.setAttribute('tabindex', '0');

  if (initialExcluded !== undefined) {
    updateToggleState(toggleEl, initialExcluded);
  } else {
    toggleEl.setAttribute('aria-label', 'Exclude this question');
    toggleEl.replaceChildren(createIcon(PENDING_ICON));
  }

  async function handleToggle() {
    if (!onToggle) return;
    toggleEl.classList.add('loading');
    try {
      const nowExcluded = await onToggle(identifier);
      updateToggleState(toggleEl, nowExcluded);
    } catch (error) {
      console.error('Failed to toggle exclude:', error);
      toggleEl.replaceChildren(createIcon(WARNING_ICON));
      toggleEl.setAttribute('aria-label', 'Error toggling exclude state');
    } finally {
      toggleEl.classList.remove('loading');
    }
  }

  toggleEl.addEventListener('click', (e) => {
    e.stopPropagation();
    handleToggle();
  });

  toggleEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      handleToggle();
    }
  });

  return toggleEl;
}
