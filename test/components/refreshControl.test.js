import { describe, it, expect, beforeEach, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  refreshConfig: vi.fn(),
  resetSkrining: vi.fn(),
  resetNotChecked: vi.fn(),
  alert: vi.fn(),
  setConfig: vi.fn(),
  initializeSkriningPage: vi.fn(),
  initializeRegisterForm: vi.fn(),
}));

vi.mock('../../src/store', () => ({
  store: { refreshConfig: mocks.refreshConfig },
}));
vi.mock('../../src/handlers/skrining', () => ({ resetSkrining: mocks.resetSkrining }));
vi.mock('../../src/handlers/skrining-form-not-checked', () => ({
  resetNotChecked: mocks.resetNotChecked,
}));
vi.mock('../../src/handlers/initialize-skrining-page', () => ({
  initializeSkriningPage: mocks.initializeSkriningPage,
}));
vi.mock('../../src/handlers/register-form', () => ({
  initializeRegisterForm: mocks.initializeRegisterForm,
}));
vi.mock('../../src/components/notification', () => ({
  notify: { alert: mocks.alert, setConfig: mocks.setConfig },
}));

async function loadControl() {
  vi.resetModules();
  return import('../../src/components/refreshControl');
}

describe('mountRefreshControl', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.clearAllMocks();
    mocks.refreshConfig.mockResolvedValue({
      panelPosition: 'bottom-left',
      silenceInfoNotification: false,
    });
    mocks.initializeSkriningPage.mockResolvedValue(null);
  });

  it('mounts a small hover-reveal button on the panel', async () => {
    const { mountRefreshControl } = await loadControl();
    const btn = mountRefreshControl(vi.fn());

    expect(btn.id).toBe('dandelion-refresh-handler');
    expect(btn.textContent).toBe('⟳');
    expect(btn.title).toBe('Refresh Handler');
    expect(btn.getAttribute('aria-label')).toBe('Refresh Handler');
    expect(btn.style.pointerEvents).toBe('auto');
    expect(document.getElementById('dandelion-control-panel').contains(btn)).toBe(true);

    const style = document.getElementById('dandelion-refresh-style');
    expect(style.textContent).toContain('opacity: 0.15');
    expect(style.textContent).toContain('#dandelion-refresh-handler:hover');
  });

  it('click reloads the position, resets handlers, and reroutes', async () => {
    const { mountRefreshControl } = await loadControl();
    const onReroute = vi.fn(async () => {});
    const btn = mountRefreshControl(onReroute);
    const marker = document.createElement('div');
    marker.className = 'dandelion-debug-marker';
    document.body.appendChild(marker);

    btn.click();
    await vi.waitFor(() => expect(onReroute).toHaveBeenCalledOnce());

    expect(mocks.refreshConfig).toHaveBeenCalledOnce();
    expect(mocks.resetSkrining).toHaveBeenCalledOnce();
    expect(mocks.resetNotChecked).toHaveBeenCalledOnce();
    expect(marker.isConnected).toBe(false);
    expect(btn.style.bottom).toBe('-6px');
    expect(btn.style.left).toBe('-6px');
  });

  it('reports a failed refresh instead of throwing', async () => {
    mocks.refreshConfig.mockRejectedValue(new Error('storage down'));
    const { mountRefreshControl } = await loadControl();
    const onReroute = vi.fn();
    const btn = mountRefreshControl(onReroute);

    btn.click();
    await vi.waitFor(() => expect(mocks.alert).toHaveBeenCalledOnce());

    expect(onReroute).not.toHaveBeenCalled();
    expect(mocks.resetSkrining).not.toHaveBeenCalled();
  });
});
