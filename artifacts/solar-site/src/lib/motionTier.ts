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
 * "lite" tira paralaxe, cenas presas e animações contínuas. Entra só quando o
 * usuário pede menos movimento, o aparelho é de entrada (2 GB ou menos) ou na
 * prévia do admin.
 *
 * Núcleos e economia de dados não entram na conta: o iPhone sempre informa 2
 * núcleos e um Android comum de 4 a 6 GB informa "4", então essas pistas
 * desligavam as animações em quase todo celular.
 */
export function detectMotionTier(env: MotionEnv): MotionTier {
  if (env.preview || env.reducedMotion) return "lite";
  if (typeof env.deviceMemory === "number" && env.deviceMemory <= 2) return "lite";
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
