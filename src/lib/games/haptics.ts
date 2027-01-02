import { Capacitor } from "@capacitor/core";

export type ArcadeHaptic = "tick" | "bump" | "loss" | "success";
export type ArcadeHapticStrength = "gentle" | "strong";
export interface ArcadeHapticsSettings {
  enabled: boolean;
  strength: ArcadeHapticStrength;
}

const STORAGE_KEY = "alkeplay.arcade.vibrations";
const DEFAULT_SETTINGS: ArcadeHapticsSettings = { enabled: false, strength: "gentle" };
const WEB_PATTERNS: Record<ArcadeHapticStrength, Record<ArcadeHaptic, number | number[]>> = {
  gentle: { tick: 12, bump: 28, loss: [30, 50, 30], success: [20, 40, 20, 40, 45] },
  strong: { tick: 22, bump: 50, loss: [55, 65, 60], success: [35, 45, 35, 45, 80] },
};
const COOLDOWN_MS: Record<ArcadeHaptic, number> = { tick: 100, bump: 350, loss: 500, success: 500 };
const lastPlayed: Partial<Record<ArcadeHaptic, number>> = {};

export const getArcadeHapticsSettings = (): ArcadeHapticsSettings => {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY) ?? "null") as Partial<ArcadeHapticsSettings> | null;
    return {
      enabled: saved?.enabled === true,
      strength: saved?.strength === "strong" ? "strong" : "gentle",
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveArcadeHapticsSettings = (settings: ArcadeHapticsSettings) => {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // A blocked storage API should not stop a game from working.
  }
};

export const isArcadeVibrationSupported = () =>
  Capacitor.isNativePlatform() || (typeof navigator !== "undefined" && typeof navigator.vibrate === "function");

export const playArcadeHaptic = (kind: ArcadeHaptic, force = false): boolean => {
  const settings = getArcadeHapticsSettings();
  if (!settings.enabled) return false;

  const native = Capacitor.isNativePlatform();
  const webVibrate = typeof navigator !== "undefined" && typeof navigator.vibrate === "function"
    ? navigator.vibrate.bind(navigator)
    : null;
  if (!native && !webVibrate) return false;

  const now = Date.now();
  if (!force && now - (lastPlayed[kind] ?? -Infinity) < COOLDOWN_MS[kind]) return false;
  lastPlayed[kind] = now;

  if (native) {
    void import("@capacitor/haptics").then(async ({ Haptics, ImpactStyle, NotificationType }) => {
      if (kind === "tick" || kind === "bump") {
        const style = kind === "tick"
          ? settings.strength === "strong" ? ImpactStyle.Medium : ImpactStyle.Light
          : settings.strength === "strong" ? ImpactStyle.Heavy : ImpactStyle.Medium;
        await Haptics.impact({ style });
        return;
      }
      await Haptics.notification({ type: kind === "success" ? NotificationType.Success : NotificationType.Error });
    }).catch(() => {
      // Unsupported devices and interrupted system haptics need no game error.
    });
  } else {
    webVibrate?.(WEB_PATTERNS[settings.strength][kind]);
  }
  return true;
};
