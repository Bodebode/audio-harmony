import { describe, expect, it } from 'bun:test';
import {
  canAccessPremiumFeature,
  canOpenPaymentRoute,
  canUseWebPayments,
  WEB_PAYMENTS_ENABLED,
} from '../src/lib/platform';
import { songs } from '../src/data/songs';

describe('catalogue access without a paid tier', () => {
  it('temporarily disables website purchases', () => expect(WEB_PAYMENTS_ENABLED).toBe(false));
  it('disables website checkout on native devices', () => expect(canUseWebPayments(true)).toBe(false));
  it('disables website checkout on the website', () => expect(canUseWebPayments(false)).toBe(false));
  it('blocks native premium checkout routes', () => expect(canOpenPaymentRoute('/premium', true)).toBe(false));
  it('blocks website premium checkout routes', () => expect(canOpenPaymentRoute('/premium', false)).toBe(false));
  it('blocks native supporter payment routes', () => expect(canOpenPaymentRoute('/support', true)).toBe(false));
  it('blocks website supporter payment routes', () => expect(canOpenPaymentRoute('/support', false)).toBe(false));
  it('allows native account settings', () => expect(canOpenPaymentRoute('/profile', true)).toBe(true));
  it('allows website account settings', () => expect(canOpenPaymentRoute('/profile', false)).toBe(true));
  it('lets native listeners play every song', () => expect(canAccessPremiumFeature(false, true)).toBe(true));
  it('lets website listeners play every song', () => expect(canAccessPremiumFeature(false, false)).toBe(true));
  it('makes all 11 catalogue songs available to native listeners', () => {
    expect(songs).toHaveLength(11);
    expect(songs.every(song => !song.isPremium || canAccessPremiumFeature(false, true))).toBe(true);
  });
  it('makes all 11 catalogue songs available to website listeners', () => {
    expect(songs).toHaveLength(11);
    expect(songs.every(song => !song.isPremium || canAccessPremiumFeature(false, false))).toBe(true);
  });
});
