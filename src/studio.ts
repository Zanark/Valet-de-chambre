import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { getGarment, type Outfit } from './wardrobe';

type Ring = { y: number; x: number; z: number; rx: number; rz: number };

function clothSurface(rings: Ring[], segments = 48, folds = 0.003): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  rings.forEach((ring, row) => {
    for (let column = 0; column <= segments; column++) {
      const angle = column / segments * Math.PI * 2;
      const ripple = Math.sin(angle * 9 + row * 0.7) * folds;
      positions.push(ring.x + Math.cos(angle) * (ring.rx + ripple), ring.y,
        ring.z + Math.sin(angle) * (ring.rz + ripple));
      uvs.push(column / segments, row / (rings.length - 1));
      if (row < rings.length - 1 && column < segments) {
        const a = row * (segments + 1) + column;
        const b = a + segments + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function fabricTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is unavailable for fabric details.');
  context.fillStyle = '#b7b7b7';
  context.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 2) {
    context.fillStyle = i % 4 === 0 ? '#aaa' : '#c6c6c6';
    context.fillRect(i, 0, 1, 128);
    context.fillStyle = '#92929255';
    context.fillRect(0, i, 128, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 12);
  return texture;
}

export class WardrobeStudio {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(31, 1, 0.1, 30);
  private readonly figure = new THREE.Group();
  private readonly shirt = new THREE.Group();
  private readonly trousers = new THREE.Group();
  private readonly controls: OrbitControls;
  private readonly observer: ResizeObserver;
  private readonly weave = fabricTexture();
  private readonly shirtMaterial = new THREE.MeshStandardMaterial({ roughness: 0.94, side: THREE.DoubleSide });
  private readonly trouserMaterial = new THREE.MeshStandardMaterial({ roughness: 0.96, side: THREE.DoubleSide });
  private readonly skin = new THREE.MeshStandardMaterial({ color: '#c7b9a2', roughness: 0.72 });
  private readonly seam = new THREE.MeshStandardMaterial({ color: '#68726e', roughness: 1 });
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private spinning = false;
  private frame = 0;
  private lastTime = 0;
  private disposed = false;

  constructor(private readonly host: HTMLElement, onFailure: (message: string) => void) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.45;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.setAttribute('aria-label', '3D mannequin wearing your selected outfit. Drag to rotate; scroll to zoom. Keyboard controls are below.');
    this.renderer.domElement.setAttribute('role', 'img');
    this.renderer.domElement.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.setSpinning(false);
      onFailure('The 3D connection was lost. Reload the page to restore it. Your outfit and wardrobe still work.');
    });
    this.host.prepend(this.renderer.domElement);
    this.camera.position.set(2.4, 1.65, 4.2);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.96, 0);
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 6.6;
    this.controls.minPolarAngle = Math.PI * 0.27;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.enablePan = false;
    this.controls.addEventListener('change', this.render);
    this.controls.addEventListener('start', () => this.setSpinning(false));
    this.scene.add(new THREE.HemisphereLight('#fff8e9', '#8c9d93', 2.5));
    const key = new THREE.DirectionalLight('#fff8ee', 3.2);
    key.position.set(3, 5, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -2;
    key.shadow.camera.right = 2;
    key.shadow.camera.top = 3;
    key.shadow.camera.bottom = -2;
    key.shadow.normalBias = 0.025;
    this.scene.add(key);
    const fill = new THREE.DirectionalLight('#e4ede8', 2);
    fill.position.set(-3, 3, -2);
    this.scene.add(fill);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.68, 0.045, 80),
      new THREE.MeshStandardMaterial({ color: '#d3d5c9', roughness: 0.85 }));
    base.position.y = -0.035;
    base.receiveShadow = true;
    this.scene.add(base, this.figure);
    this.createFigure();
    this.shirtMaterial.bumpMap = this.weave;
    this.shirtMaterial.bumpScale = 0.005;
    this.trouserMaterial.bumpMap = this.weave;
    this.trouserMaterial.bumpScale = 0.009;
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(this.host);
    document.addEventListener('visibilitychange', this.visibility);
    this.reducedMotion.addEventListener('change', this.motionChange);
    this.controls.update();
    this.resize();
  }

  private mesh(geometry: THREE.BufferGeometry, material: THREE.Material, parent = this.figure): THREE.Mesh {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  private ellipsoid(x: number, y: number, z: number, sx: number, sy: number, sz: number, material = this.skin): THREE.Mesh {
    const mesh = this.mesh(new THREE.SphereGeometry(1, 32, 24), material);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    return mesh;
  }

  private createFigure(): void {
    const hips = new THREE.Bone();
    hips.name = 'hips';
    hips.position.y = 0.97;
    const chest = new THREE.Bone();
    chest.name = 'chest';
    chest.position.y = 0.5;
    hips.add(chest);
    const headBone = new THREE.Bone();
    headBone.name = 'head';
    headBone.position.y = 0.28;
    chest.add(headBone);
    this.figure.add(hips);
    const neck = this.mesh(new THREE.CylinderGeometry(0.074, 0.09, 0.17, 32), this.skin);
    neck.position.y = 1.69;
    const head = this.ellipsoid(0, 1.87, 0, 0.119, 0.164, 0.113);
    const nose = this.ellipsoid(0, 1.86, 0.105, 0.021, 0.035, 0.025);
    const leftEar = this.ellipsoid(-0.117, 1.865, 0, 0.022, 0.04, 0.024);
    const rightEar = this.ellipsoid(0.117, 1.865, 0, 0.022, 0.04, 0.024);
    for (const sign of [-1, 1]) {
      const arm = new THREE.Bone();
      arm.name = sign < 0 ? 'left-arm' : 'right-arm';
      arm.position.set(sign * 0.3, 0.06, 0);
      chest.add(arm);
      const hand = this.ellipsoid(sign * 0.47, 0.95, 0.012, 0.052, 0.102, 0.044);
      hand.rotation.z = sign * 0.1;
      const thumb = this.ellipsoid(sign * 0.43, 0.96, 0.035, 0.023, 0.053, 0.024);
      const leg = new THREE.Bone();
      leg.name = sign < 0 ? 'left-leg' : 'right-leg';
      leg.position.set(sign * 0.14, 0, 0);
      hips.add(leg);
      const foot = this.ellipsoid(sign * 0.152, 0.065, 0.05, 0.095, 0.062, 0.18);
      this.figure.updateMatrixWorld(true);
      arm.attach(hand);
      arm.attach(thumb);
      leg.attach(foot);
    }
    this.figure.add(this.shirt, this.trousers);
    this.figure.updateMatrixWorld(true);
    for (const part of [head, nose, leftEar, rightEar]) headBone.attach(part);
    chest.attach(neck);
    chest.attach(this.shirt);
    hips.attach(this.trousers);
    this.shirt.position.set(0, 0, 0);
    this.trousers.position.set(0, 0, 0);
  }

  private clearGarments(group: THREE.Group): void {
    for (const child of [...group.children]) {
      group.remove(child);
      if (child instanceof THREE.Mesh) child.geometry.dispose();
    }
  }

  setOutfit(outfit: Outfit): void {
    const top = getGarment(outfit.topId);
    const bottom = getGarment(outfit.bottomId);
    this.shirtMaterial.color.set(top.color);
    this.trouserMaterial.color.set(bottom.color);
    this.clearGarments(this.shirt);
    this.clearGarments(this.trousers);
    // Geometry is authored in figure space, then placed into the bone-local frame.
    const torso: Ring[] = [
      { y: 1.035, x: 0, z: 0, rx: 0.252, rz: 0.146 },
      { y: 1.055, x: 0, z: 0, rx: 0.254, rz: 0.148 },
      { y: 1.13, x: 0, z: 0, rx: 0.245, rz: 0.145 },
      { y: 1.27, x: 0, z: 0, rx: 0.24, rz: 0.145 },
      { y: 1.43, x: 0, z: 0, rx: 0.267, rz: 0.15 },
      { y: 1.55, x: 0, z: 0, rx: 0.292, rz: 0.145 },
      { y: 1.605, x: 0, z: 0, rx: 0.267, rz: 0.13 },
      { y: 1.652, x: 0, z: 0, rx: 0.094, rz: 0.083 },
    ];
    const shirtMesh = this.mesh(clothSurface(torso), this.shirtMaterial, this.shirt);
    shirtMesh.position.y = -1.47;
    const collar = this.mesh(new THREE.TorusGeometry(0.088, 0.009, 10, 48), this.shirtMaterial, this.shirt);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.65 - 1.47, 0);
    collar.scale.y = 0.92;
    for (const sign of [-1, 1]) {
      const shoulder = this.mesh(new THREE.SphereGeometry(1, 28, 20), this.shirtMaterial, this.shirt);
      shoulder.position.set(sign * 0.281, 1.541 - 1.47, 0);
      shoulder.scale.set(0.103, 0.088, 0.12);
      const sleeve = this.mesh(clothSurface([
        { y: 1.57, x: sign * 0.263, z: 0, rx: 0.092, rz: 0.123 },
        { y: 1.5, x: sign * 0.326, z: 0, rx: 0.092, rz: 0.113 },
        { y: 1.38, x: sign * 0.365, z: 0, rx: 0.087, rz: 0.103 },
        { y: 1.25, x: sign * 0.405, z: 0, rx: 0.084, rz: 0.091 },
        { y: 1.13, x: sign * 0.444, z: 0, rx: 0.08, rz: 0.08 },
        { y: 1.08, x: sign * 0.459, z: 0, rx: 0.063, rz: 0.067 },
        { y: 1.035, x: sign * 0.468, z: 0, rx: 0.059, rz: 0.06 },
      ]), this.shirtMaterial, this.shirt);
      sleeve.position.y = -1.47;
      const leg = this.mesh(clothSurface([
        { y: 1.08, x: sign * 0.126, z: 0, rx: 0.132, rz: 0.149 },
        { y: 0.96, x: sign * 0.132, z: 0, rx: 0.139, rz: 0.153 },
        { y: 0.84, x: sign * 0.143, z: 0, rx: 0.139, rz: 0.147 },
        { y: 0.67, x: sign * 0.15, z: 0, rx: 0.13, rz: 0.13 },
        { y: 0.49, x: sign * 0.152, z: 0.005, rx: 0.12, rz: 0.119 },
        { y: 0.28, x: sign * 0.154, z: 0, rx: bottom.model === 'jeans' ? 0.125 : 0.106, rz: 0.114 },
        { y: 0.145, x: sign * 0.154, z: 0.012, rx: bottom.model === 'jeans' ? 0.13 : 0.108, rz: 0.112 },
      ], 48, 0.0035), this.trouserMaterial, this.trousers);
      leg.position.y = -0.97;
      if (bottom.model === 'cargo') {
        const pocket = this.mesh(new THREE.BoxGeometry(0.028, 0.19, 0.19, 1, 2, 1), this.trouserMaterial, this.trousers);
        pocket.position.set(sign * 0.278, 0.67 - 0.97, 0.014);
        const flap = this.mesh(new THREE.BoxGeometry(0.033, 0.036, 0.198), this.trouserMaterial, this.trousers);
        flap.position.set(sign * 0.28, 0.755 - 0.97, 0.014);
      }
      const hem = this.mesh(new THREE.TorusGeometry(bottom.model === 'jeans' ? 0.125 : 0.106, 0.0025, 6, 48), this.seam, this.trousers);
      hem.rotation.x = Math.PI / 2;
      hem.position.set(sign * 0.154, 0.16 - 0.97, 0.012);
      hem.scale.y = 0.87;
    }
    this.host.dataset.top = top.id;
    this.host.dataset.bottom = bottom.id;
    this.host.dataset.ready = 'true';
    this.render();
  }

  private resize = (): void => {
    const { width, height } = this.host.getBoundingClientRect();
    if (!width || !height || this.disposed) return;
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.render();
  };

  private render = (): void => {
    if (!this.disposed) this.renderer.render(this.scene, this.camera);
  };

  rotate(amount: number): void {
    this.figure.rotation.y += amount;
    this.render();
  }

  zoom(amount: number): void {
    const offset = this.camera.position.clone().sub(this.controls.target);
    const distance = THREE.MathUtils.clamp(offset.length() + amount, this.controls.minDistance, this.controls.maxDistance);
    this.camera.position.copy(this.controls.target).add(offset.setLength(distance));
    this.controls.update();
  }

  reset(): void {
    this.setSpinning(false);
    this.figure.rotation.y = 0;
    this.camera.position.set(2.4, 1.65, 4.2);
    this.controls.target.set(0, 0.96, 0);
    this.controls.update();
    this.render();
  }

  setView(back: boolean): void {
    this.setSpinning(false);
    this.figure.rotation.y = back ? Math.PI : 0;
    this.camera.position.set(0, 1.4, 4.8);
    this.controls.update();
    this.render();
  }

  setSpinning(value: boolean): boolean {
    this.spinning = value && !this.reducedMotion.matches && !document.hidden;
    this.host.dispatchEvent(new CustomEvent('spinchange', { detail: this.spinning }));
    cancelAnimationFrame(this.frame);
    if (this.spinning) {
      this.lastTime = performance.now();
      const tick = (time: number): void => {
        if (!this.spinning) return;
        this.rotate(Math.min((time - this.lastTime) / 1000, 0.05) * 0.4);
        this.lastTime = time;
        this.frame = requestAnimationFrame(tick);
      };
      this.frame = requestAnimationFrame(tick);
    }
    return this.spinning;
  }

  private visibility = (): void => { if (document.hidden) this.setSpinning(false); };
  private motionChange = (): void => { if (this.reducedMotion.matches) this.setSpinning(false); };

  dispose(): void {
    this.setSpinning(false);
    this.disposed = true;
    this.observer.disconnect();
    document.removeEventListener('visibilitychange', this.visibility);
    this.reducedMotion.removeEventListener('change', this.motionChange);
    this.controls.dispose();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material: THREE.Material) => material.dispose());
      }
    });
    this.weave.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
