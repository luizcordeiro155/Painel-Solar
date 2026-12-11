import { PREVIEW_MODE } from "./previewBridge";

export type MotionTier = "full" | "lite";

export type MotionEnv = {
  reducedMotion: boolean;
  saveData?: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  preview?: boolean;
};

/**
 * "lite" tira paralaxe, cartões grudados e animações contínuas. Entra quando o
 * usuário pede menos movimento, quer economizar dados, o aparelho declara pouca
 * memória/núcleos, ou na prévia do admin.
 */
export function detectMotionTier(env: MotionEnv): MotionTier {
  if (env.preview || env.reducedMotion || env.saveData) return "lite";
  if (typeof env.deviceMemory === "number" && env.deviceMemory <= 4) return "lite";
  if (typeof env.hardwareConcurrency === "number" && env.hardwareConcurrency <= 4) return "lite";
  return "full";
}

function readEnv(): MotionEnv {
  if (typeof window === "undefined") return { reducedMotion: false };

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  return {
    reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
    saveData: nav.connection?.saveData,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    preview: PREVIEW_MODE,
  };
}

/** Decidido uma vez ao carregar. */
export const motionTier: MotionTier = detectMotionTier(readEnv());

export function initMotionTier() {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.motion = motionTier;
  if (PREVIEW_MODE) document.documentElement.dataset.preview = "1";
}

export function useMotionTier(): MotionTier {
  return motionTier;
}
