import { Capacitor } from '@capacitor/core';

// Temporarily offer the complete catalogue without a paid tier on every platform.
// Keep native checkout disabled independently if website payments are re-enabled later.
export const WEB_PAYMENTS_ENABLED = false;

export const canUseWebPayments = (native = Capacitor.isNativePlatform()): boolean =>
  WEB_PAYMENTS_ENABLED && !native;

export const canAccessPremiumFeature = (isPremiumActive: boolean, native = Capacitor.isNativePlatform()): boolean =>
  native || !WEB_PAYMENTS_ENABLED || isPremiumActive;

export const canOpenPaymentRoute = (path: string, native = Capacitor.isNativePlatform()): boolean =>
  canUseWebPayments(native) || !['/premium', '/support'].includes(path.replace(/\/$/, ''));

// iOS ignores in-app audio volume changes; listeners use the phone's volume buttons instead.
export const canControlVolume = (platform = Capacitor.getPlatform()): boolean => platform !== 'ios';
