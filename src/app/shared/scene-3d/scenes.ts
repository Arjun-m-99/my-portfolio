import * as THREE from 'three';

/** A themed 3D object plus its per-frame animation. */
interface ThemeScene {
  group: THREE.Group;
  update(t: number): void;
}

/** Right half of the bat outline as [control, end] quadratic segments; the left half is mirrored. */
const BAT_START: [number, number] = [0, 0.32];
const BAT_RIGHT: [[number, number] | null, [number, number]][] = [
  [null, [0.1, 0.32]],
  [null, [0.17, 0.62]],
  [null, [0.25, 0.25]],
  [[0.55, 0.6], [1.0, 0.55]],
  [[1.45, 0.45], [1.7, -0.05]],
  [[1.35, 0.05], [1.15, -0.2]],
  [[0.85, -0.1], [0.65, -0.35]],
  [[0.3, -0.3], [0, -0.75]],
];

function batShape() {
  const shape = new THREE.Shape();
  shape.moveTo(...BAT_START);
  const pts = [BAT_START, ...BAT_RIGHT.map(([, e]) => e)];
  BAT_RIGHT.forEach(([c, e]) => (c ? shape.quadraticCurveTo(c[0], c[1], e[0], e[1]) : shape.lineTo(e[0], e[1])));
  for (let i = BAT_RIGHT.length - 1; i >= 0; i--) {
    const c = BAT_RIGHT[i][0];
    const e = pts[i];
    if (c) shape.quadraticCurveTo(-c[0], c[1], -e[0], e[1]);
    else shape.lineTo(-e[0], e[1]);
  }
  return shape;
}

const cssColor = (name: string, fallback: string) =>
  getComputedStyle(document.body).getPropertyValue(name).trim() || fallback;

function glowMat(color: THREE.ColorRepresentation, opacity = 1) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

function lineMat(color: THREE.ColorRepresentation, opacity = 1) {
  return new THREE.LineBasicMaterial({ color, transparent: true, opacity });
}

function edges(geo: THREE.BufferGeometry, mat: THREE.LineBasicMaterial) {
  return new THREE.LineSegments(new THREE.EdgesGeometry(geo), mat);
}

function ironman(): ThemeScene {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: '#9fb4c2', metalness: 0.9, roughness: 0.3 });
  const cyan = '#7fe6ff';

  g.add(new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.14, 24, 96), metal));

  const coils = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.32), metal);
    seg.position.set(Math.sin(a) * 1.75, Math.cos(a) * 1.75, 0);
    seg.rotation.z = -a;
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.34), glowMat(cyan, 0.85));
    light.position.set(seg.position.x, seg.position.y, 0.02);
    light.rotation.z = -a;
    coils.add(seg, light);
  }
  g.add(coils);

  g.add(new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.09, 16, 72), metal));

  const dashes = new THREE.Group();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), glowMat(cyan, 0.9));
    d.position.set(Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.1);
    d.rotation.z = a + Math.PI / 2;
    dashes.add(d);
  }
  g.add(dashes);

  const core = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 16), glowMat('#e6fbff'));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 16), glowMat(cyan, 0.35));
  const glow = new THREE.PointLight(cyan, 30, 12);
  glow.position.z = 1;
  g.add(core, halo, glow);

  return {
    group: g,
    update(t) {
      g.rotation.y = Math.sin(t * 0.35) * 0.6;
      g.rotation.x = Math.sin(t * 0.25) * 0.25;
      coils.rotation.z = t * 0.25;
      dashes.rotation.z = -t * 0.9;
      halo.scale.setScalar(1 + Math.sin(t * 2.4) * 0.12);
      glow.intensity = 24 + Math.sin(t * 2.4) * 8;
    },
  };
}

function batman(): ThemeScene {
  const g = new THREE.Group();
  const batGeo = new THREE.ExtrudeGeometry(batShape(), {
    depth: 0.25,
    curveSegments: 16,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.05,
    bevelSegments: 2,
  });
  batGeo.center();
  batGeo.scale(1.55, 1.55, 1.55);
  const emblem = new THREE.Group();
  emblem.add(
    new THREE.Mesh(batGeo, new THREE.MeshStandardMaterial({ color: '#15171c', metalness: 0.7, roughness: 0.35 })),
    new THREE.LineSegments(new THREE.EdgesGeometry(batGeo, 30), lineMat('#ffd60a', 0.6)),
  );

  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 64), glowMat('#ffd60a', 0.55));
  disc.scale.set(4.4, 2.7, 1);
  disc.position.z = -2.8;

  const beamMat = glowMat('#ffd60a', 0.06);
  beamMat.side = THREE.DoubleSide;
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 48, 1, true), beamMat);
  beam.rotation.x = -Math.PI / 2;
  beam.position.z = -7.4;

  const signal = new THREE.Group();
  signal.add(disc, beam);
  const light = new THREE.PointLight('#ffd60a', 25, 10);
  light.position.set(0, 1.5, 3);
  g.add(signal, emblem, light);

  return {
    group: g,
    update(t) {
      emblem.rotation.y = Math.sin(t * 0.4) * 0.55;
      emblem.position.y = Math.sin(t * 0.8) * 0.08;
      signal.rotation.y = Math.sin(t * 0.4) * 0.25;
      (disc.material as THREE.MeshBasicMaterial).opacity =
        0.45 + Math.sin(t * 3.1) * 0.04 + Math.sin(t * 7.3) * 0.02;
    },
  };
}

function developer(): ThemeScene {
  const g = new THREE.Group();
  const a = cssColor('--brand-blue', '#58a6ff');
  const b = cssColor('--accent', '#bc8cff');
  const bar = (len: number, color: string, x: number, y: number, rz: number) => {
    const geo = new THREE.BoxGeometry(0.24, len, 0.24);
    const m = new THREE.Group();
    m.add(edges(geo, lineMat(color)), new THREE.Mesh(geo, glowMat(color, 0.12)));
    m.position.set(x, y, 0);
    m.rotation.z = rz;
    return m;
  };
  const left = new THREE.Group();
  left.add(bar(1.5, a, -1.9, 0.5, -0.8), bar(1.5, a, -1.9, -0.5, 0.8));
  const right = new THREE.Group();
  right.add(bar(1.5, a, 1.9, 0.5, 0.8), bar(1.5, a, 1.9, -0.5, -0.8));
  const slash = bar(3, b, 0, 0, -0.35);
  g.add(left, right, slash);

  const dots = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute(Array.from({ length: 360 }, () => (Math.random() - 0.5) * 9), 3),
    ),
    new THREE.PointsMaterial({ color: a, size: 0.04, transparent: true, opacity: 0.7 }),
  );
  g.add(dots);

  return {
    group: g,
    update(t) {
      g.rotation.y = Math.sin(t * 0.4) * 0.7;
      g.rotation.x = Math.sin(t * 0.3) * 0.15;
      left.position.x = -Math.abs(Math.sin(t * 0.8)) * 0.25;
      right.position.x = Math.abs(Math.sin(t * 0.8)) * 0.25;
      slash.rotation.y = t * 0.8;
      dots.rotation.y = -t * 0.05;
    },
  };
}

function enterprise(): ThemeScene {
  const g = new THREE.Group();
  const a = cssColor('--brand-blue', '#2b6cb0');
  const b = cssColor('--accent', '#0d9488');
  const globe = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.SphereGeometry(2, 20, 14)),
    lineMat(a, 0.45),
  );
  g.add(globe);

  const nodes: THREE.Mesh[] = [];
  [0.4, -0.7, 1.2].forEach((tilt, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6 + i * 0.25, 0.012, 8, 128), glowMat(b, 0.7));
    ring.rotation.set(Math.PI / 2 + tilt, tilt, 0);
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 8), glowMat(b));
    ring.add(node);
    nodes.push(node);
    g.add(ring);
  });

  return {
    group: g,
    update(t) {
      globe.rotation.y = t * 0.15;
      nodes.forEach((n, i) => {
        const r = 2.6 + i * 0.25;
        const ang = t * (0.6 + i * 0.25) + i * 2;
        n.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0);
      });
      g.rotation.x = Math.sin(t * 0.2) * 0.15;
    },
  };
}

function minimalist(): ThemeScene {
  const g = new THREE.Group();
  const cube = edges(new THREE.BoxGeometry(2.6, 2.6, 2.6), lineMat('#000000', 0.55));
  const ico = edges(new THREE.IcosahedronGeometry(1.1, 0), lineMat('#e10600', 0.8));
  g.add(cube, ico);
  return {
    group: g,
    update(t) {
      cube.rotation.set(t * 0.15, t * 0.2, 0);
      ico.rotation.set(-t * 0.3, -t * 0.25, t * 0.1);
    },
  };
}

function rings(): ThemeScene {
  const g = new THREE.Group();
  const a = cssColor('--brand-blue', '#2563eb');
  const b = cssColor('--accent', '#7c3aed');
  const mat = (c: string) =>
    new THREE.MeshStandardMaterial({ color: c, metalness: 0.4, roughness: 0.25, transparent: true, opacity: 0.85 });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.09, 24, 128), mat(a));
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.09, 24, 128), mat(b));
  const r3 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.09, 24, 128), mat(a));
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.45, 0.12, 128, 16), mat(b));
  g.add(r1, r2, r3, knot);
  return {
    group: g,
    update(t) {
      r1.rotation.set(t * 0.3, t * 0.2, 0);
      r2.rotation.set(-t * 0.25, t * 0.35, 0);
      r3.rotation.set(t * 0.4, -t * 0.3, 0);
      knot.rotation.set(t * 0.5, t * 0.4, 0);
      g.position.y = Math.sin(t * 0.7) * 0.1;
    },
  };
}

const BUILDERS: Record<string, () => ThemeScene> = {
  ironman,
  batman,
  developer,
  enterprise,
  minimalist,
  light: rings,
  dark: rings,
};

/** Canvas opacity per theme, so the scene stays behind the content. */
const OPACITY: Record<string, number> = {
  ironman: 0.42,
  batman: 0.32,
  developer: 0.4,
  enterprise: 0.35,
  minimalist: 0.22,
  light: 0.28,
  dark: 0.35,
};

export interface BackdropHandle {
  setTheme(theme: string): void;
  destroy(): void;
}

export function createBackdrop(canvas: HTMLCanvasElement, reducedMotion: boolean): BackdropHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 9;
  scene.add(new THREE.AmbientLight('#ffffff', 0.6));
  const key = new THREE.DirectionalLight('#ffffff', 2);
  key.position.set(3, 4, 6);
  scene.add(key);

  let current: ThemeScene | null = null;
  let themeName = '';
  let raf = 0;
  const pointer = { x: 0, y: 0 };
  const clock = new THREE.Clock();

  const layout = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (current) {
      current.group.scale.setScalar(camera.aspect > 1.2 ? 1.25 : Math.max(0.55, camera.aspect * 0.95));
    }
    if (reducedMotion) frame();
  };

  const frame = () => {
    if (!current) return;
    current.update(clock.getElapsedTime());
    scene.rotation.y += (pointer.x * 0.25 - scene.rotation.y) * 0.05;
    scene.rotation.x += (pointer.y * 0.15 - scene.rotation.x) * 0.05;
    renderer.render(scene, camera);
  };

  const loop = () => {
    frame();
    raf = requestAnimationFrame(loop);
  };

  const start = () => {
    cancelAnimationFrame(raf);
    if (reducedMotion) frame();
    else if (!document.hidden) loop();
  };

  const disposeScene = () => {
    if (!current) return;
    scene.remove(current.group);
    current.group.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((x) => x.dispose());
    });
    current = null;
  };

  const onPointer = (e: PointerEvent) => {
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  };
  const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());

  window.addEventListener('resize', layout);
  if (!reducedMotion) window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  return {
    setTheme(theme) {
      if (theme === themeName) return;
      themeName = theme;
      disposeScene();
      const build = BUILDERS[theme];
      if (!build) {
        cancelAnimationFrame(raf);
        renderer.clear();
        canvas.style.opacity = '0';
        return;
      }
      current = build();
      scene.add(current.group);
      canvas.style.opacity = String(OPACITY[theme] ?? 0.3);
      layout();
      start();
    },
    destroy() {
      cancelAnimationFrame(raf);
      disposeScene();
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.dispose();
    },
  };
}
