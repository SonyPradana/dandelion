import { isInNotCheckedList, toggleNotCheckedItem } from '../utils/notChecked.js';

const TOGGLE_CLASS = 'dandelion-not-checked-toggle';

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

/**
 * Updates the visual representation of the toggle.
 * @param {HTMLElement} toggleElement - The element to update.
 * @param {boolean} isActive - Whether the item is currently in the list.
 */
function updateToggleState(toggleElement, isActive) {
  toggleElement.replaceChildren(createIcon(isActive ? REMOVE_ICON : ADD_ICON));
}

/**
 * Handles the click event to add or remove an item from the master list.
 * @param {HTMLElement} toggleElement - The toggle element being clicked.
 * @param {string} identifier - The row ID associated with the toggle.
 */
async function handleToggle(toggleElement, identifier) {
  toggleElement.style.opacity = '0.5';
  try {
    const isNowActive = await toggleNotCheckedItem(identifier);
    updateToggleState(toggleElement, isNowActive);
  } finally {
    toggleElement.style.opacity = '1';
  }
}

/**
 * Creates a new toggle button instance for managing "Not Checked" list items.
 * @param {string} identifier - The row ID to be managed by this toggle.
 * @returns {HTMLSpanElement} The created toggle element.
 */
export function createNotCheckedToggle(identifier) {
  const toggle = document.createElement('span');
  toggle.className = TOGGLE_CLASS;
  toggle.style.cssText = `
    cursor: pointer;
    margin-left: 0.5rem;
    font-size: 0.6875rem;
    font-family: 'SF Mono', 'Monaco', 'Consolas', monospace;
    user-select: none;
    transition: opacity 0.2s ease;
  `;

  isInNotCheckedList(identifier).then((isActive) => {
    updateToggleState(toggle, isActive);
  });

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    handleToggle(toggle, identifier);
  });

  return toggle;
}
