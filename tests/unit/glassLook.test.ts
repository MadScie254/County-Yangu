import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyPrefsToDocument } from '@/shared/state/prefs';

const base = { locale: 'en' as const, theme: 'light' as const, highContrast: false, simpleMode: false, textScale: 1 };

describe('glass look preference', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  afterEach(() => { delete document.documentElement.dataset.look; });

  it('is on unless turned off', () => {
    applyPrefsToDocument(base);
    expect(document.documentElement.dataset.look).toBe('glass');
    applyPrefsToDocument({ ...base, glass: true });
    expect(document.documentElement.dataset.look).toBe('glass');
  });

  it('can be switched to the classic look', () => {
    applyPrefsToDocument({ ...base, glass: false });
    expect(document.documentElement.dataset.look).toBe('classic');
  });
});
