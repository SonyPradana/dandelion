import { describe, it, expect } from 'vitest';
import { migrateConfig } from '../src/configuration.js';

describe('migrateConfig', () => {
  it('seeds the default profiles when nothing is stored', () => {
    const config = migrateConfig({});

    expect(Object.keys(config.profiles)).toEqual(['profile1', 'profile2']);
    expect(config.activeProfile).toBe('profile1');
  });

  it('keeps the stored profile list authoritative after a delete', () => {
    const config = migrateConfig({
      activeProfile: 'profile1',
      profiles: { profile1: { name: 'Satu' } },
    });

    expect(Object.keys(config.profiles)).toEqual(['profile1']);
    expect(config.profiles.profile2).toBeUndefined();
  });

  it('does not resurrect default keys when only custom profiles exist', () => {
    const config = migrateConfig({
      activeProfile: 'profile3',
      profiles: { profile3: { name: 'Tiga' } },
    });

    expect(Object.keys(config.profiles)).toEqual(['profile3']);
    expect(config.profiles.profile1).toBeUndefined();
    expect(config.profiles.profile2).toBeUndefined();
  });

  it('fills missing per-profile fields with defaults', () => {
    const config = migrateConfig({
      activeProfile: 'profile1',
      profiles: { profile1: { name: 'Satu' } },
    });

    expect(config.profiles.profile1.formSkrining).toMatchObject({
      url: '',
      scrollToButton: true,
      respectInput: false,
    });
    expect(config.profiles.profile1.registerForm).toMatchObject({
      retryMax: 3,
      retryDelay: 2000,
      respectInput: true,
    });
  });

  it('falls back to the first profile when activeProfile no longer exists', () => {
    const config = migrateConfig({
      activeProfile: 'profile2',
      profiles: { profile1: { name: 'Satu' }, profile3: { name: 'Tiga' } },
    });

    expect(config.activeProfile).toBe('profile1');
  });

  it('preserves a valid activeProfile', () => {
    const config = migrateConfig({
      activeProfile: 'profile3',
      profiles: { profile1: { name: 'Satu' }, profile3: { name: 'Tiga' } },
    });

    expect(config.activeProfile).toBe('profile3');
  });

  it('migrates old-format config without adding default profiles', () => {
    const config = migrateConfig({
      activeProfile: 'profile1',
      formSelector: '#form',
      surveySelector: '#survey',
      profiles: { profile1: { radioButtonKeywords: 'ya' } },
    });

    expect(Object.keys(config.profiles)).toEqual(['profile1']);
    expect(config.profiles.profile1.formSkrining.radioButtonKeywords).toBe('ya');
  });
});
