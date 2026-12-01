import { h } from '../utils/dom';
import { store } from '../store';
import { controlPanel } from './controlPanel';
import { notify } from './notification';
import { resetSkrining } from '../handlers/skrining';
import { resetNotChecked } from '../handlers/skrining-form-not-checked';

const STYLE_ID = 'dandelion-refresh-style';
const MARKER_SELECTOR = '.dandelion-debug-marker, .dandelion-row-marker';

const BUTTON_STYLE = {
  position: 'absolute',
  top: '-6px',
  right: '-6px',
  zIndex: '10001',
  width: '18px',
  height: '18px',
  padding: '0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'rgba(255, 255, 255, 0.8)',
  color: '#3f3f46',
  border: '1px solid rgba(0, 0, 0, 0.1)',
  borderRadius: '50%',
  fontSize: '11px',
  lineHeight: '1',
  cursor: 'pointer',
  pointerEvents: 'auto',
};

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #dandelion-refresh-handler {
      opacity: 0.15;
      transition: opacity 0.2s ease-in-out;
    }
    #dandelion-refresh-handler:hover,
    #dandelion-refresh-handler:focus-visible {
      opacity: 1;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Mounts the refresh control on the panel corner. One click reloads the panel
 * position, drops the old handlers, and reroutes the current URL.
 * @param {() => Promise<void>} onReroute
 * @returns {HTMLButtonElement}
 */
export function mountRefreshControl(onReroute) {
  ensureStyle();

  const btn = h(
    'button',
    {
      id: 'dandelion-refresh-handler',
      type: 'button',
      title: 'Refresh Handler',
      'aria-label': 'Refresh Handler',
      style: BUTTON_STYLE,
    },
    '⟳',
  );

  let refreshing = false;
  btn.addEventListener('click', async () => {
    if (refreshing) return;
    refreshing = true;
    try {
      const config = await store.refreshConfig();
      notify.setConfig(config);
      controlPanel.applyConfigPosition(config.panelPosition);
      controlPanel.clear();
      resetSkrining();
      resetNotChecked();
      document.querySelectorAll(MARKER_SELECTOR).forEach((el) => el.remove());
      await onReroute();
    } catch (error) {
      console.error('[Dandelion] Refresh failed:', error);
      notify.alert('Refresh Handler', 'Gagal memuat ulang handler.');
    } finally {
      refreshing = false;
    }
  });

  controlPanel.mountOverlay(btn);
  return btn;
}
