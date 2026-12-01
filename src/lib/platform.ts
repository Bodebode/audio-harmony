import { Capacitor } from '@capacitor/core';

export const canUseWebPayments = (native = Capacitor.isNativePlatform()): boolean => !native;

// Native releases are completely free, including songs marked Premium on the website.
export const canAccessPremiumFeature = (isPremiumActive: boolean, native = Capacitor.isNativePlatform()): boolean =>
  native || isPremiumActive;

export const canOpenPaymentRoute = (path: string, native = Capacitor.isNativePlatform()): boolean =>
  canUseWebPayments(native) || !['/premium', '/support'].includes(path.replace(/\/$/, ''));