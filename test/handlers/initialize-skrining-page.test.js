import { describe, it, expect, beforeEach, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  initializeSkriningForm: vi.fn(),
  initializeSkriningSend: vi.fn(),
  initializeSkrining: vi.fn(),
  initializeNotChecked: vi.fn(),
  bootstrapSkriningGate: vi.fn(),
  clearFlashData: vi.fn(),
  removeControl: vi.fn(),
  notify: { info: vi.fn() },
  config: { value: {} },
  features: new Set(),
}));

vi.mock('../../src/handlers/skriningform.js', () => ({
  initializeSkriningForm: mocks.initializeSkriningForm,
}));
vi.mock('../../src/handlers/skrining-send.js', () => ({
  initializeSkriningSend: mocks.initializeSkriningSend,
}));
vi.mock('../../src/handlers/skrining.js', () => ({
  initializeSkrining: mocks.initializeSkrining,
}));
vi.mock('../../src/handlers/skrining-form-not-checked.js', () => ({
  initialize: mocks.initializeNotChecked,
}));
vi.mock('../../src/store.js', () => ({
  store: { getActiveConfig: vi.fn(async () => mocks.config.value) },
}));
vi.mock('../../src/quota/quota-manager.js', () => ({
  isFeatureEnabled: vi.fn((feature) => mocks.features.has(feature)),
}));
vi.mock('../../src/utils/flashSession.js', () => ({
  REGISTER_FORM_SOURCE: 'register-form',
  isSkriningMandiri: (flashData) =>
    flashData?.['skrining mandiri'] === true || flashData?.['skrining mandiri'] === 'true',
  clearFlashData: mocks.clearFlashData,
}));
vi.mock('../../src/handlers/skriningform/bootstrap-gate.js', () => ({
  bootstrapSkriningGate: mocks.bootstrapSkriningGate,
}));
vi.mock('../../src/components/notification', () => ({
  notify: mocks.notify,
}));
vi.mock('../../src/components/controlPanel.js', () => ({
  controlPanel: { remove: mocks.removeControl },
}));

async function loadRouter() {
  vi.resetModules();
  return import('../../src/handlers/initialize-skrining-page.js');
}

describe('initializeSkriningPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.features = new Set([
      'skriningform',
      'skrining-send',
      'zen-mode',
      'skrining-form-not-checked',
    ]);
    mocks.config.value = {};
    mocks.bootstrapSkriningGate.mockResolvedValue('done');
  });

  it('mounts the skrining form without auto assist', async () => {
    window.history.replaceState({}, '', '/form-skrining');
    mocks.config.value = { formSkrining: { url: '/form-skrining' } };
    const { initializeSkriningPage } = await loadRouter();
    const flashData = { pinneds: { nik: '123' } };

    const page = await initializeSkriningPage(flashData, { autoAssist: false });

    expect(page).toBe('form-skrining');
    expect(mocks.initializeSkriningForm).toHaveBeenCalledWith(flashData, undefined, {
      autoAssist: false,
    });
    expect(mocks.initializeSkriningSend).toHaveBeenCalledOnce();
    expect(mocks.clearFlashData).not.toHaveBeenCalled();
  });

  it('forces auto assist off for a register-form handoff', async () => {
    window.history.replaceState({}, '', '/form-skrining');
    mocks.config.value = { formSkrining: { url: '/form-skrining' } };
    const { initializeSkriningPage } = await loadRouter();
    const flashData = { _source: 'register-form', pinneds: { nik: '123' } };

    await initializeSkriningPage(flashData);

    expect(mocks.initializeSkriningForm).toHaveBeenCalledWith(flashData, undefined, {
      autoAssist: false,
    });
    expect(mocks.bootstrapSkriningGate).not.toHaveBeenCalled();
    expect(mocks.clearFlashData).toHaveBeenCalledOnce();
    expect(mocks.clearFlashData.mock.invocationCallOrder[0]).toBeGreaterThan(
      mocks.initializeSkriningForm.mock.invocationCallOrder[0],
    );
  });

  it('bootstraps the gate before mounting an allowed handoff', async () => {
    window.history.replaceState({}, '', '/form-skrining');
    mocks.config.value = { formSkrining: { url: '/form-skrining' } };
    const { initializeSkriningPage } = await loadRouter();
    const flashData = {
      _source: 'register-form',
      'skrining mandiri': true,
      pinneds: { nik: '123' },
    };

    await initializeSkriningPage(flashData, { autoAssist: false });

    expect(mocks.bootstrapSkriningGate).toHaveBeenCalledWith(flashData);
    expect(mocks.bootstrapSkriningGate.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.initializeSkriningForm.mock.invocationCallOrder[0],
    );
    expect(mocks.initializeSkriningForm).toHaveBeenCalledWith(flashData, undefined, {
      autoAssist: false,
    });
  });

  it('does not bootstrap when redirect is disabled', async () => {
    window.history.replaceState({}, '', '/form-skrining');
    mocks.config.value = { formSkrining: { url: '/form-skrining' } };
    const { initializeSkriningPage } = await loadRouter();

    await initializeSkriningPage({
      _source: 'register-form',
      'skrining mandiri': false,
      pinneds: { nik: '123' },
    });

    expect(mocks.bootstrapSkriningGate).not.toHaveBeenCalled();
  });

  it('tells the user when the flash date cannot be selected', async () => {
    window.history.replaceState({}, '', '/form-skrining');
    mocks.config.value = { formSkrining: { url: '/form-skrining' } };
    mocks.bootstrapSkriningGate.mockResolvedValue('date-fallback');
    const { initializeSkriningPage } = await loadRouter();

    await initializeSkriningPage({ _source: 'register-form', 'skrining mandiri': true });

    expect(mocks.notify.info).toHaveBeenCalledOnce();
  });

  it('does not bootstrap the gate outside the skrining form', async () => {
    window.history.replaceState({}, '', '/lain');
    const { initializeSkriningPage } = await loadRouter();

    await initializeSkriningPage({
      _source: 'register-form',
      'skrining mandiri': true,
      pinneds: { nik: '123' },
    });

    expect(mocks.bootstrapSkriningGate).not.toHaveBeenCalled();
    expect(mocks.initializeSkriningForm).not.toHaveBeenCalled();
  });

  it('does not initialize the same URL twice', async () => {
    window.history.replaceState({}, '', '/form-skrining');
    mocks.config.value = { formSkrining: { url: '/form-skrining' } };
    const { initializeSkriningPage } = await loadRouter();

    await initializeSkriningPage();
    const second = await initializeSkriningPage();

    expect(second).toBe('already');
    expect(mocks.initializeSkriningForm).toHaveBeenCalledOnce();
  });

  it('re-initializes the same URL when forced', async () => {
    window.history.replaceState({}, '', '/form-skrining');
    mocks.config.value = { formSkrining: { url: '/form-skrining' } };
    const { initializeSkriningPage } = await loadRouter();

    await initializeSkriningPage();
    const second = await initializeSkriningPage({}, { autoAssist: false, mode: 'refresh' });

    expect(second).toBe('form-skrining');
    expect(mocks.initializeSkriningForm).toHaveBeenCalledTimes(2);
  });

  it('mounts the not-checked panel on the list page', async () => {
    window.history.replaceState({}, '', '/pemeriksaan');
    mocks.config.value = { notChecked: { url: '/pemeriksaan' } };
    const { initializeSkriningPage } = await loadRouter();

    const page = await initializeSkriningPage();

    expect(page).toBe('not-checked');
    expect(mocks.initializeNotChecked).toHaveBeenCalledOnce();
    expect(mocks.removeControl).toHaveBeenCalledWith('dandelion-register-form-btn');
  });

  it('bootstraps the gate before mounting the not-checked panel', async () => {
    window.history.replaceState({}, '', '/pemeriksaan');
    mocks.config.value = { notChecked: { url: '/pemeriksaan' } };
    const { initializeSkriningPage } = await loadRouter();
    const flashData = {
      _source: 'register-form',
      'skrining mandiri': true,
      pinneds: { nik: '123' },
    };

    const page = await initializeSkriningPage(flashData);

    expect(page).toBe('not-checked');
    expect(mocks.bootstrapSkriningGate).toHaveBeenCalledWith(flashData);
    expect(mocks.bootstrapSkriningGate.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.initializeNotChecked.mock.invocationCallOrder[0],
    );
  });

  it('returns null when the URL matches nothing', async () => {
    window.history.replaceState({}, '', '/lain');
    const { initializeSkriningPage } = await loadRouter();

    expect(await initializeSkriningPage()).toBeNull();
  });
});
