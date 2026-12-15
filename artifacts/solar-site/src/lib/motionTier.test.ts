import { describe, expect, it } from "vitest";
import { detectMotionTier } from "./motionTier";

describe("detectMotionTier", () => {
  it("aparelho capaz recebe movimento completo", () => {
    expect(detectMotionTier({ reducedMotion: false, deviceMemory: 8, hardwareConcurrency: 8 })).toBe("full");
  });
  it("respeita o pedido de menos movimento", () => {
    expect(detectMotionTier({ reducedMotion: true, deviceMemory: 8, hardwareConcurrency: 8 })).toBe("lite");
  });
  it("iPhone (que sempre informa 2 núcleos) recebe movimento completo", () => {
    expect(detectMotionTier({ reducedMotion: false, hardwareConcurrency: 2 })).toBe("full");
  });
  it("celular Android comum (informa 4 GB) recebe movimento completo", () => {
    expect(detectMotionTier({ reducedMotion: false, deviceMemory: 4, hardwareConcurrency: 8 })).toBe("full");
  });
  it("notebook de 4 núcleos recebe movimento completo", () => {
    expect(detectMotionTier({ reducedMotion: false, deviceMemory: 8, hardwareConcurrency: 4 })).toBe("full");
  });
  it("economia de dados não tira as animações", () => {
    expect(detectMotionTier({ reducedMotion: false, saveData: true, deviceMemory: 8 })).toBe("full");
  });
  it("só aparelho de entrada (2 GB ou menos) cai no modo leve", () => {
    expect(detectMotionTier({ reducedMotion: false, deviceMemory: 2, hardwareConcurrency: 8 })).toBe("lite");
    expect(detectMotionTier({ reducedMotion: false, deviceMemory: 1 })).toBe("lite");
  });
  it("navegador que não informa nada recebe movimento completo", () => {
    expect(detectMotionTier({ reducedMotion: false })).toBe("full");
  });
  it("a prévia do admin sempre usa o modo leve", () => {
    expect(detectMotionTier({ reducedMotion: false, deviceMemory: 8, preview: true })).toBe("lite");
  });
});
