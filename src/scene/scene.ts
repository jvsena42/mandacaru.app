/**
 * Hero 3D scene: the Mandacaru mark rebuilt as a cactus of Bitcoin blocks that
 * "sync" into place, crowned by a glowing node, over a desert of data points.
 * Loaded lazily (dynamic import) so three.js never blocks first paint.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  Group,
  HemisphereLight,
  DirectionalLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  ACESFilmicToneMapping,
  SRGBColorSpace,
  BoxGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, easeOutBack, easeOutCubic, lerp } from '../lib/motion';
import { CROWN, buildBlocks, buildSegments, dropStart, toWorld } from './layout';

const AMBER = new Color('#feb22c');
const AMBER_LIGHT = new Color('#ffd58a');
const BROWN = new Color('#462d00');
const GREEN = new Color('#4aba71');

const DROP_HEIGHT = 7;
const DROP_DURATION = 0.9;

export interface SceneOptions {
  reducedMotion: boolean;
  /** Fewer particles on small / low-power screens. */
  lowPower: boolean;
}

interface AnimatedBlock {
  mesh: Mesh<RoundedBoxGeometry, MeshStandardMaterial>;
  edges: LineSegments<EdgesGeometry, LineBasicMaterial>;
  restY: number;
  start: number;
}

const POINT_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uWave;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y += uWave * (sin(p.x * 0.35 + uTime * 0.6) * 0.28 + cos(p.z * 0.45 + uTime * 0.4) * 0.22);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed * 1.8) + aSeed * 40.0);
    vAlpha = twinkle * smoothstep(60.0, 8.0, -mv.z);
    gl_PointSize = uSize * uPixelRatio * (0.6 + aSeed) * (12.0 / -mv.z);
  }
`;

const POINT_FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

function pointsMaterial(color: Color, size: number, wave: number, pixelRatio: number): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: POINT_VERT,
    fragmentShader: POINT_FRAG,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uSize: { value: size },
      uWave: { value: wave },
      uColor: { value: color },
    },
  });
}

function withSeeds(geometry: BufferGeometry, count: number): BufferGeometry {
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) seeds[i] = Math.random();
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
  return geometry;
}

function makeDunes(lowPower: boolean, pixelRatio: number): Points {
  const cols = lowPower ? 70 : 120;
  const rows = lowPower ? 26 : 40;
  const positions = new Float32Array(cols * rows * 3);
  let i = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      positions[i++] = (c / (cols - 1) - 0.5) * 60;
      positions[i++] = -0.4;
      positions[i++] = -r * 0.9 + 6;
    }
  }
  const geo = withSeeds(new BufferGeometry().setAttribute('position', new BufferAttribute(positions, 3)), cols * rows);
  return new Points(geo, pointsMaterial(AMBER, 2.2, 1, pixelRatio));
}

function makeStars(lowPower: boolean, pixelRatio: number): Points {
  const count = lowPower ? 350 : 800;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.45;
    const radius = 30 + Math.random() * 20;
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi) - 6;
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 18;
  }
  const geo = withSeeds(new BufferGeometry().setAttribute('position', new BufferAttribute(positions, 3)), count);
  return new Points(geo, pointsMaterial(new Color('#fff1d6'), 3.2, 0, pixelRatio));
}

function makePollen(lowPower: boolean, pixelRatio: number): Points {
  const count = lowPower ? 60 : 140;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 1] = Math.random() * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
  }
  const geo = withSeeds(new BufferGeometry().setAttribute('position', new BufferAttribute(positions, 3)), count);
  return new Points(geo, pointsMaterial(AMBER_LIGHT, 3, 0, pixelRatio));
}

function cylinderBetween(from: Vector3, to: Vector3, radius: number, material: MeshStandardMaterial): Mesh {
  const dir = new Vector3().subVectors(to, from);
  const length = Math.max(dir.length(), 0.001);
  const mesh = new Mesh(new CylinderGeometry(radius, radius, length, 8), material);
  mesh.position.copy(from).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

export class HeroScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(35, 1, 0.1, 200);
  private readonly cactus = new Group();
  private readonly connectors = new Group();
  private readonly crown = new Group();
  private readonly crownLight = new PointLight(GREEN, 0, 8, 1.6);
  private readonly blocks: AnimatedBlock[] = [];
  private readonly particles: Points[] = [];
  private readonly pollen: Points;
  private readonly pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private scroll = 0;
  private frame = 0;
  private running = false;
  private startTime = 0;
  private readonly introEnd: number;
  private readonly cameraBase = new Vector3();
  private readonly lookAt = new Vector3(0, 3.6, 0);
  private resizeObserver?: ResizeObserver;

  constructor(
    private readonly container: HTMLElement,
    private readonly opts: SceneOptions,
  ) {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, opts.lowPower ? 1.5 : 2);
    this.renderer = new WebGLRenderer({ antialias: !opts.lowPower, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    const canvas = this.renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'hero__canvas';
    container.appendChild(canvas);

    this.scene.add(new HemisphereLight(new Color('#ffe2b0'), new Color('#2a1a05'), 1.4));
    const sun = new DirectionalLight(new Color('#fff0d0'), 2.2);
    sun.position.set(5, 9, 7);
    this.scene.add(sun);
    const rim = new DirectionalLight(new Color('#ff8a3d'), 1.6);
    rim.position.set(-6, 3, -5);
    this.scene.add(rim);

    this.buildCactus();
    this.scene.add(this.cactus);

    const dunes = makeDunes(opts.lowPower, pixelRatio);
    const stars = makeStars(opts.lowPower, pixelRatio);
    this.pollen = makePollen(opts.lowPower, pixelRatio);
    this.particles.push(dunes, stars, this.pollen);
    this.scene.add(dunes, stars, this.pollen);

    const lastStart = dropStart(this.blocks.length - 1);
    this.introEnd = lastStart + DROP_DURATION + 0.8;

    this.resize();
    if (opts.reducedMotion) this.applyFinalState();
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.stop();
      container.classList.remove('is-live');
    });
  }

  private buildCactus(): void {
    const blocks = buildBlocks();
    for (const b of blocks) {
      const geo = new RoundedBoxGeometry(b.size[0], b.size[1], b.size[2], 4, 0.22);
      const mat = new MeshStandardMaterial({
        color: b.part === 'trunk' ? AMBER : new Color('#f6a516'),
        roughness: 0.42,
        metalness: 0.15,
        emissive: AMBER,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
      });
      const mesh = new Mesh(geo, mat);
      mesh.position.set(...b.position);
      const edges = new LineSegments(
        new EdgesGeometry(new BoxGeometry(b.size[0] * 1.02, b.size[1] * 1.02, b.size[2] * 1.02)),
        new LineBasicMaterial({ color: AMBER_LIGHT, transparent: true, opacity: 0 }),
      );
      mesh.add(edges);
      this.cactus.add(mesh);
      this.blocks.push({ mesh, edges, restY: b.position[1], start: dropStart(b.order) });
    }

    const linkMat = new MeshStandardMaterial({
      color: AMBER_LIGHT,
      emissive: AMBER,
      emissiveIntensity: 0.4,
      roughness: 0.5,
    });
    const spineMat = new MeshStandardMaterial({ color: new Color('#ffe7b8'), roughness: 0.6 });
    for (const s of buildSegments()) {
      const from = new Vector3(...s.from);
      const to = new Vector3(...s.to);
      this.connectors.add(
        cylinderBetween(from, to, s.kind === 'link' ? 0.09 : 0.035, s.kind === 'link' ? linkMat : spineMat),
      );
    }
    // Ground line under the trunk.
    const [gx1, gy] = toWorld(44, 83);
    const [gx2] = toWorld(64, 83);
    this.connectors.add(cylinderBetween(new Vector3(gx1, gy, 0), new Vector3(gx2, gy, 0), 0.09, linkMat));
    this.connectors.scale.setScalar(0.001);
    this.cactus.add(this.connectors);

    const [cx, cy] = toWorld(CROWN.x, CROWN.y);
    const ring = new Mesh(
      new TorusGeometry(CROWN.r / 10, 0.08, 16, 64),
      new MeshStandardMaterial({ color: AMBER_LIGHT, emissive: GREEN, emissiveIntensity: 0.9, roughness: 0.3 }),
    );
    const core = new Mesh(
      new SphereGeometry(0.24, 24, 24),
      new MeshStandardMaterial({ color: GREEN, emissive: GREEN, emissiveIntensity: 2.2 }),
    );
    this.crown.add(ring, core, this.crownLight);
    this.crown.position.set(cx, cy, 0);
    this.crown.scale.setScalar(0.001);
    this.cactus.add(this.crown);

    // Soft brown shadow disc on the ground.
    const shadow = new Mesh(
      new SphereGeometry(1, 32, 16),
      new MeshStandardMaterial({ color: BROWN, transparent: true, opacity: 0.35, roughness: 1 }),
    );
    shadow.scale.set(4.2, 0.05, 1.6);
    shadow.position.y = -0.1;
    this.cactus.add(shadow);
  }

  private applyFinalState(): void {
    for (const b of this.blocks) {
      b.mesh.position.y = b.restY;
      b.mesh.material.opacity = 1;
      b.edges.material.opacity = 0.35;
    }
    this.connectors.scale.setScalar(1);
    this.crown.scale.setScalar(1);
    this.crownLight.intensity = 3;
  }

  private animateIntro(t: number): void {
    for (const b of this.blocks) {
      const p = clamp((t - b.start) / DROP_DURATION);
      b.mesh.position.y = b.restY + DROP_HEIGHT * (1 - easeOutBack(p, 1.2));
      b.mesh.material.opacity = easeOutCubic(p * 1.6);
      // Flash on landing, then settle — like a block being validated.
      const landed = clamp((t - b.start - DROP_DURATION * 0.7) / 0.6);
      b.mesh.material.emissiveIntensity = landed > 0 && landed < 1 ? Math.sin(landed * Math.PI) * 0.9 : 0;
      b.edges.material.opacity = 0.35 * easeOutCubic(landed);
    }
    const last = dropStart(this.blocks.length - 1) + DROP_DURATION;
    const linkP = clamp((t - last + 0.4) / 0.6);
    this.connectors.scale.setScalar(Math.max(0.001, easeOutCubic(linkP)));
    const crownP = clamp((t - last) / 0.8);
    this.crown.scale.setScalar(Math.max(0.001, easeOutBack(crownP, 2)));
  }

  private readonly onPointerMove = (e: PointerEvent): void => {
    this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };

  private readonly onScroll = (): void => {
    const h = this.container.offsetHeight || window.innerHeight;
    this.scroll = clamp(window.scrollY / h);
  };

  private readonly onVisibility = (): void => {
    if (document.hidden) this.stop();
    else this.start();
  };

  resize(): void {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    const aspect = w / h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = aspect;
    // Fit ~9.5 units of height and ~11 units of width in view.
    const fit = 2 * Math.tan((this.camera.fov * Math.PI) / 360);
    const dist = Math.max(9.5 / fit, 11 / (fit * aspect));
    this.cameraBase.set(0, 4.4, dist);
    this.camera.position.copy(this.cameraBase);
    this.camera.lookAt(this.lookAt);
    this.camera.updateProjectionMatrix();
    if (!this.running) this.render(this.opts.reducedMotion ? this.introEnd : 0);
  }

  private render(t: number): void {
    for (const p of this.particles) (p.material as ShaderMaterial).uniforms.uTime!.value = t;
    this.renderer.render(this.scene, this.camera);
  }

  private readonly loop = (now: number): void => {
    if (!this.running) return;
    const t = (now - this.startTime) / 1000;
    if (t < this.introEnd) this.animateIntro(t);

    this.pointer.x = lerp(this.pointer.x, this.pointer.tx, 0.05);
    this.pointer.y = lerp(this.pointer.y, this.pointer.ty, 0.05);
    this.cactus.rotation.y = Math.sin(t * 0.25) * 0.28 + this.pointer.x * 0.45;
    this.cactus.rotation.x = this.pointer.y * 0.06;
    this.cactus.position.y = Math.sin(t * 0.8) * 0.08 - this.scroll * 1.5;

    this.crown.rotation.z = t * 0.4;
    this.crown.children[0]!.rotation.y = t * 1.2;
    this.crownLight.intensity = t > this.introEnd - 1 ? 2.4 + Math.sin(t * 2.4) * 1.2 : 0;

    const pos = this.pollen.geometry.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) + 0.006;
      if (y > 10) y = 0;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
    this.particles[1]!.rotation.y = t * 0.01;

    this.camera.position.set(
      this.cameraBase.x + this.pointer.x * 0.8,
      this.cameraBase.y - this.pointer.y * 0.4 + this.scroll * 1.2,
      this.cameraBase.z + this.scroll * 4,
    );
    this.camera.lookAt(this.lookAt);
    this.render(t);
    this.frame = requestAnimationFrame(this.loop);
  };

  start(): void {
    if (this.opts.reducedMotion || this.running) return;
    this.running = true;
    if (!this.startTime) this.startTime = performance.now();
    this.frame = requestAnimationFrame(this.loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  mount(): void {
    this.container.classList.add('is-live');
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    if (this.opts.reducedMotion) {
      this.render(this.introEnd);
      return;
    }
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('scroll', this.onScroll, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
    // Pause entirely while the hero is off-screen.
    new IntersectionObserver(([entry]) => (entry?.isIntersecting ? this.start() : this.stop())).observe(this.container);
  }
}

export function createHeroScene(container: HTMLElement, opts: SceneOptions): HeroScene {
  const scene = new HeroScene(container, opts);
  scene.mount();
  return scene;
}
