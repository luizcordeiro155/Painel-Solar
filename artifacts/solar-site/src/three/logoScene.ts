import {
  ACESFilmicToneMapping,
  BoxGeometry,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  Shape,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
  type BufferGeometry,
  type Object3D,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * A logo da WM Solares reconstruída em 3D, peça por peça: o W branco, o M dourado,
 * o sol (arco + raios), a placa solar azul e o arco de baixo.
 * - Entrada: as peças chegam voando e se montam.
 * - Rolagem (0 → 1): a logo se desmonta; o sol sobe, as letras abrem e a placa
 *   vem para a frente.
 */

type Vec3 = [number, number, number];
type Pose = { p: Vec3; r: Vec3; s: number };
type Part = { node: Object3D; home: Pose; from: Pose; apart: Pose; delay: number; phase: number };

export type LogoColors = { ouro: string; sol: string; agua: string; texto: string };
export type LogoSceneHandle = { setProgress(value: number): void; dispose(): void };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 4);

function letterShape(flip: boolean) {
  // Um W de traço grosso; virado de cabeça para baixo vira o M.
  const points: [number, number][] = [
    [0, 1], [0.34, 1], [0.5, 0.4], [0.66, 1], [0.84, 1], [1.0, 0.4], [1.16, 1], [1.5, 1],
    [1.14, 0], [0.9, 0], [0.75, 0.58], [0.6, 0], [0.36, 0],
  ];
  const shape = new Shape();
  points.forEach(([x, y], index) => {
    const py = flip ? 1 - y : y;
    if (index === 0) shape.moveTo(x, py);
    else shape.lineTo(x, py);
  });
  shape.closePath();
  return shape;
}

function extrude(shape: Shape, depth: number, bevel = 0.035) {
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geometry.center();
  return geometry;
}

export function createLogoScene(canvas: HTMLCanvasElement, colors: LogoColors): LogoSceneHandle {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.7;

  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 0, 10);

  const key = new DirectionalLight(new Color(colors.ouro), 2.6);
  key.position.set(3, 5, 6);
  const rim = new PointLight(new Color(colors.agua), 60, 30);
  rim.position.set(-5, -1, 3);
  const warm = new PointLight(new Color(colors.sol), 40, 30);
  warm.position.set(3, 3, 2);
  scene.add(key, rim, warm);

  const disposables: { dispose(): void }[] = [pmrem, environment.texture];
  const material = (color: string, options: Partial<{ metalness: number; roughness: number; emissive: string; glow: number }> = {}) => {
    const mat = new MeshStandardMaterial({
      color: new Color(color),
      metalness: options.metalness ?? 0.75,
      roughness: options.roughness ?? 0.28,
      emissive: new Color(options.emissive ?? "#000000"),
      emissiveIntensity: options.glow ?? 0,
    });
    disposables.push(mat);
    return mat;
  };
  const keep = <T extends BufferGeometry>(geometry: T) => {
    disposables.push(geometry);
    return geometry;
  };

  const gold = material(colors.ouro, { metalness: 0.9, roughness: 0.2, emissive: colors.sol, glow: 0.22 });
  const white = material("#F4F6FB", { metalness: 0.35, roughness: 0.22 });
  const blue = material(colors.agua, { metalness: 0.85, roughness: 0.16, emissive: colors.agua, glow: 0.1 });
  blue.color.multiplyScalar(0.55);
  const frameMat = material("#DCE6FF", { metalness: 0.8, roughness: 0.3 });

  const logo = new Group();
  scene.add(logo);
  const parts: Part[] = [];
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647 - 0.5;
  };

  function add(node: Object3D, home: Pose, apart: Pose) {
    const direction: Vec3 = [random() * 14, random() * 9 + 1, 4 + random() * 8];
    parts.push({
      node,
      home,
      apart,
      from: { p: direction, r: [random() * 6, random() * 6, random() * 6], s: home.s * 0.4 },
      delay: parts.length * 0.055,
      phase: random() * 6.28,
    });
    logo.add(node);
  }

  // Sol: arco + cinco raios
  const arc = new Mesh(keep(new TorusGeometry(1.02, 0.1, 14, 56, Math.PI)), gold);
  arc.scale.z = 0.55;
  add(arc, { p: [0, 0.95, -0.25], r: [0, 0, 0], s: 1 }, { p: [0, 2.7, -1.2], r: [0.25, 0, 0], s: 1.55 });

  const rayShape = new Shape();
  rayShape.moveTo(-0.13, 0);
  rayShape.lineTo(0.13, 0);
  rayShape.lineTo(0, 0.62);
  rayShape.closePath();
  const rayGeometry = keep(extrude(rayShape, 0.08, 0.02));
  [30, 60, 90, 120, 150].forEach((degrees, index) => {
    const angle = (degrees * Math.PI) / 180;
    const ray = new Mesh(rayGeometry, gold);
    const radius = 1.56;
    const far = 2.9 + (index % 2) * 0.5;
    add(
      ray,
      { p: [Math.cos(angle) * radius, 0.95 + Math.sin(angle) * radius, -0.25], r: [0, 0, angle - Math.PI / 2], s: 1 },
      {
        p: [Math.cos(angle) * far, 2.7 + Math.sin(angle) * far * 0.8, -1.2],
        r: [0.3, 0.2, angle - Math.PI / 2 + 0.5],
        s: 1.5,
      },
    );
  });

  // Letras
  const w = new Mesh(keep(extrude(letterShape(false), 0.3)), white);
  add(w, { p: [-1.02, 0.42, 0], r: [0, 0, 0], s: 1.38 }, { p: [-4.4, 0.6, 1.2], r: [0.15, 0.85, -0.12], s: 1.5 });
  const m = new Mesh(keep(extrude(letterShape(true), 0.3)), gold);
  add(m, { p: [1.05, 0.42, 0.02], r: [0, 0, 0], s: 1.38 }, { p: [4.4, 0.6, 1.2], r: [0.15, -0.85, 0.12], s: 1.5 });

  // Placa solar: 3 x 3 células numa moldura
  const panel = new Group();
  const cell = keep(new BoxGeometry(0.66, 0.36, 0.05));
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 3; column++) {
      const box = new Mesh(cell, blue);
      box.position.set((column - 1) * 0.72, (row - 1) * 0.42, 0.03);
      panel.add(box);
    }
  }
  panel.add(new Mesh(keep(new BoxGeometry(2.24, 1.34, 0.04)), frameMat));
  add(panel, { p: [0.5, -0.72, 0.45], r: [-1.02, 0, -0.06], s: 1 }, { p: [0, -1.5, 2.2], r: [-1.2, 0, 0], s: 2.3 });

  // Arco de baixo
  const swoosh = new Mesh(keep(new TorusGeometry(2.25, 0.075, 12, 64, 1.95)), gold);
  swoosh.scale.z = 0.5;
  add(swoosh, { p: [0.25, 1.05, -0.05], r: [0, 0, 3.32], s: 1 }, { p: [0, 1.4, -2], r: [0.9, 0, 4.9], s: 2.1 });

  let width = 0;
  let height = 0;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  let progress = 0;
  let shown = 0;
  let pointerX = 0;
  let pointerY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let visible = true;
  let frame = 0;
  const start = performance.now();

  const onPointer = (event: PointerEvent) => {
    pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerY = (event.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(render);
  });
  watcher.observe(canvas);

  function render(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    frame = requestAnimationFrame(render);
    if (!width) return;

    const time = (now - start) / 1000;
    shown += (progress - shown) * 0.14;
    const apart = smooth(0.02, 0.62, shown);

    // Enquadramento: ao lado do título no computador, acima dele no celular; ao desmontar vai para o centro.
    const viewHeight = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    const viewWidth = viewHeight * camera.aspect;
    const wide = camera.aspect > 1.05;
    const fit = wide
      ? Math.min((viewWidth * 0.38) / 4.6, (viewHeight * 0.5) / 3.9)
      : Math.min((viewWidth * 0.78) / 4.6, (viewHeight * 0.27) / 3.9);
    const scale = mix(fit, Math.min(viewWidth / 9.5, viewHeight / 6.2), apart);
    logo.scale.setScalar(scale);
    logo.position.x = mix(wide ? viewWidth * 0.25 : 0, 0, apart);
    logo.position.y = mix(wide ? -0.5 * fit : viewHeight * 0.26, -0.4 * scale, apart);

    tiltX += (pointerY * 0.16 - tiltX) * 0.05;
    tiltY += (pointerX * 0.3 - tiltY) * 0.05;
    logo.rotation.x = tiltX + Math.sin(time * 0.5) * 0.03;
    logo.rotation.y = tiltY + Math.sin(time * 0.37) * 0.09 * (1 - apart);

    for (const part of parts) {
      const arrive = easeOut((time - 0.25 - part.delay) / 1.5);
      const bob = Math.sin(time * 0.9 + part.phase) * 0.035 * (1 + apart * 3);
      const spin = apart * Math.sin(time * 0.4 + part.phase) * 0.12;
      for (let axis = 0; axis < 3; axis++) {
        const basePosition = mix(part.from.p[axis], part.home.p[axis], arrive);
        const baseRotation = mix(part.from.r[axis], part.home.r[axis], arrive);
        const position = mix(basePosition, part.apart.p[axis], apart) + (axis === 1 ? bob : 0);
        const rotation = mix(baseRotation, part.apart.r[axis], apart) + (axis === 1 ? spin : 0);
        part.node.position.setComponent(axis, position);
        if (axis === 0) part.node.rotation.x = rotation;
        else if (axis === 1) part.node.rotation.y = rotation;
        else part.node.rotation.z = rotation;
      }
      part.node.scale.setScalar(mix(mix(part.from.s, part.home.s, arrive), part.apart.s, apart));
    }
    arc.scale.z = 0.55;
    swoosh.scale.z = 0.5;

    gold.emissiveIntensity = 0.22 + apart * 0.5 + Math.sin(time * 1.6) * 0.05;
    blue.emissiveIntensity = 0.1 + apart * 0.35;
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(render);

  const onVisibility = () => {
    if (!document.hidden && visible && !frame) frame = requestAnimationFrame(render);
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    setProgress(value) {
      progress = clamp01(value);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      watcher.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
