import { describe, expect, it } from 'bun:test';
import { canAccessPremiumFeature, canUseWebPayments, canOpenPaymentRoute } from '../src/lib/platform';
import { songs } from '../src/data/songs';

describe('Android free release', () => {
  it('disables website checkout on native devices', () => expect(canUseWebPayments(true)).toBe(false));
  it('preserves checkout on the website', () => expect(canUseWebPayments(false)).toBe(true));
  it('blocks native premium checkout routes', () => expect(canOpenPaymentRoute('/premium', true)).toBe(false));
  it('blocks native supporter payment routes', () => expect(canOpenPaymentRoute('/support', true)).toBe(false));
  it('allows native account settings', () => expect(canOpenPaymentRoute('/profile', true)).toBe(true));
  it('lets native listeners play Premium-labelled songs without payment', () => expect(canAccessPremiumFeature(false, true)).toBe(true));
  it('makes all 11 catalogue songs available to free native listeners', () => {
    expect(songs).toHaveLength(11);
    expect(songs.every(song => !song.isPremium || canAccessPremiumFeature(false, true))).toBe(true);
  });
  it('keeps website Premium songs locked for free users', () => expect(canAccessPremiumFeature(false, false)).toBe(false));
  it('keeps website Premium songs available to active subscribers', () => expect(canAccessPremiumFeature(true, false)).toBe(true));
});