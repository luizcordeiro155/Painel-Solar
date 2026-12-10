import { describe, expect, it } from "vitest";
import { detectMotionTier } from "./motionTier";

describe("detectMotionTier", () => {
  it("aparelho capaz recebe movimento completo", () => {
    expect(detectMotionTier({ reducedMotion: false, deviceMemory: 8, hardwareConcurrency: 8 })).toBe("full");
  });
  it("respeita o pedido de menos movimento", () => {
    expect(detectMotionTier({ reducedMotion: true, deviceMemory: 8, hardwareConcurrency: 8 })).toBe("lite");
  });
  it("economia de dados liga o modo leve", () => {
    expect(detectMotionTier({ reducedMotion: false, saveData: true })).toBe("lite");
  });
  it("pouca memória ou poucos núcleos ligam o modo leve", () => {
    expect(detectMotionTier({ reducedMotion: false, deviceMemory: 4 })).toBe("lite");
    expect(detectMotionTier({ reducedMotion: false, hardwareConcurrency: 4 })).toBe("lite");
  });
  it("navegador que não informa nada recebe movimento completo", () => {
    expect(detectMotionTier({ reducedMotion: false })).toBe("full");
  });
  it("a prévia do admin sempre usa o modo leve", () => {
    expect(detectMotionTier({ reducedMotion: false, deviceMemory: 8, preview: true })).toBe("lite");
  });
});
