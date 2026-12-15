import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { BurgerVariantId } from '../types';

export type CameraPresetId = 'hero' | 'top' | 'profile' | 'plinth';
export type PlinthMode = 'basalt' | 'skillet';

interface ThreeBurgerSceneProps {
  variant: BurgerVariantId;
  explodeAmount: number; // 0..1
  cameraPreset: CameraPresetId;
  plinthMode: PlinthMode;
  compact?: boolean;
  onWebGLStateChange?: (ready: boolean) => void;
}

const CAMERA_PRESETS: Record<CameraPresetId, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [3.15, 2.05, 3.65], target: [0, 0.85, 0] },
  top: { pos: [0.15, 4.7, 1.35], target: [0, 0.75, 0] },
  profile: { pos: [4.1, 1.05, 0.25], target: [0, 0.9, 0] },
  plinth: { pos: [2.6, 0.65, 2.85], target: [0, 0.65, 0] },
};

// Scratch objects outside render loop for zero GC
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createNoiseCanvasTexture(
  baseHex: string,
  accentHex: string,
  scale: number,
  isColor: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random speckled grain
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  ctx.fillStyle = accentHex;
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = (0.5 + rand() * 2.2) * scale;
    ctx.globalAlpha = 0.08 + rand() * 0.24;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0,0,0,0.85)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.38)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ThreeBurgerScene({
  variant,
  explodeAmount,
  cameraPreset,
  plinthMode,
  compact = false,
  onWebGLStateChange,
}: ThreeBurgerSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  // Mutable refs so React UI updates never recreate WebGLRenderer
  const targetExplodeRef = useRef(explodeAmount);
  const curExplodeRef = useRef(explodeAmount);
  const variantRef = useRef<BurgerVariantId>(variant);
  const plinthRef = useRef<PlinthMode>(plinthMode);
  const presetTransitionRef = useRef<{ active: boolean; preset: CameraPresetId }>({
    active: false,
    preset: cameraPreset,
  });
  const requestRenderRef = useRef<() => void>(() => {});
  const applyVariantRef = useRef<(v: BurgerVariantId) => void>(() => {});
  const applyPlinthRef = useRef<(p: PlinthMode) => void>(() => {});

  useEffect(() => {
    targetExplodeRef.current = explodeAmount;
    requestRenderRef.current();
  }, [explodeAmount]);

  useEffect(() => {
    variantRef.current = variant;
    applyVariantRef.current(variant);
    requestRenderRef.current();
  }, [variant]);

  useEffect(() => {
    plinthRef.current = plinthMode;
    applyPlinthRef.current(plinthMode);
    requestRenderRef.current();
  }, [plinthMode]);

  useEffect(() => {
    presetTransitionRef.current = { active: true, preset: cameraPreset };
    requestRenderRef.current();
  }, [cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      onWebGLStateChange?.(false);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvasEl);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
      requestRender();
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x110e09);
    scene.fog = new THREE.FogExp2(0x110e09, 0.11);

    // Studio environment reflection on all devices
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS[cameraPreset].pos);

    const controls = new OrbitControls(camera, canvasEl);
    controls.target.set(...CAMERA_PRESETS[cameraPreset].target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.2;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    // 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xd4e2f4, 0x22170d, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6bd, 2.3);
    keyLight.position.set(4.5, 6.5, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 16.0;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe3b23c, 1.35);
    rimLight.position.set(-4.2, 3.2, -3.6);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Procedural textures
    const bunColorTex = createNoiseCanvasTexture('#B96F28', '#7A3E12', 1.1, true, maxAniso);
    const bunBumpTex = createNoiseCanvasTexture('#808080', '#383838', 1.0, false, maxAniso);
    const pattyColorTex = createNoiseCanvasTexture('#462417', '#1B0D07', 1.4, true, maxAniso);
    const pattyBumpTex = createNoiseCanvasTexture('#777777', '#111111', 1.6, false, maxAniso);
    const stoneColorTex = createNoiseCanvasTexture('#221E1A', '#13100E', 1.2, true, maxAniso);
    const stoneBumpTex = createNoiseCanvasTexture('#808080', '#2A2A2A', 1.3, false, maxAniso);
    const shadowTex = createContactShadowTexture();

    // Shared disposable pools
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Ground table surface (seamless dark espresso stage)
    const tableMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x110e09,
        roughness: 1.0,
        metalness: 0.0,
        envMapIntensity: 0.08,
      })
    );
    const tableMesh = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(18, 48)), tableMat);
    tableMesh.rotation.x = -Math.PI / 2;
    tableMesh.position.y = -0.02;
    tableMesh.receiveShadow = !isSoftwareGl;
    scene.add(tableMesh);

    // 1. Plinth Group (Basalt stone slab vs Cast-iron skillet)
    const plinthGroup = new THREE.Group();
    scene.add(plinthGroup);

    const basaltShape = new THREE.Shape();
    const bw = 1.48;
    const bd = 1.48;
    const br = 0.14;
    basaltShape.moveTo(-bw + br, -bd);
    basaltShape.lineTo(bw - br, -bd);
    basaltShape.quadraticCurveTo(bw, -bd, bw, -bd + br);
    basaltShape.lineTo(bw, bd - br);
    basaltShape.quadraticCurveTo(bw, bd, bw - br, bd);
    basaltShape.lineTo(-bw + br, bd);
    basaltShape.quadraticCurveTo(-bw, bd, -bw, bd - br);
    basaltShape.lineTo(-bw, -bd + br);
    basaltShape.quadraticCurveTo(-bw, -bd, -bw + br, -bd);

    const basaltGeo = trackGeo(
      new THREE.ExtrudeGeometry(basaltShape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 3,
      })
    );
    basaltGeo.rotateX(-Math.PI / 2);
    const basaltMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: stoneColorTex,
        bumpMap: stoneBumpTex,
        bumpScale: 0.025,
        roughness: 0.88,
        metalness: 0.08,
      })
    );
    const basaltSlab = new THREE.Mesh(basaltGeo, basaltMat);
    basaltSlab.position.y = 0;
    basaltSlab.receiveShadow = !isSoftwareGl;
    basaltSlab.castShadow = !isSoftwareGl;
    plinthGroup.add(basaltSlab);

    // Cast iron skillet alternative
    const skilletGroup = new THREE.Group();
    const ironMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e1b18,
        bumpMap: stoneBumpTex,
        bumpScale: 0.015,
        roughness: 0.52,
        metalness: 0.72,
      })
    );
    const skilletPanGeo = trackGeo(new THREE.CylinderGeometry(1.52, 1.38, 0.22, 36));
    const skilletPan = new THREE.Mesh(skilletPanGeo, ironMat);
    skilletPan.position.y = 0.11;
    skilletPan.receiveShadow = !isSoftwareGl;
    skilletPan.castShadow = !isSoftwareGl;
    skilletGroup.add(skilletPan);

    const handleGeo = trackGeo(new THREE.BoxGeometry(1.25, 0.08, 0.24));
    const skilletHandle = new THREE.Mesh(handleGeo, ironMat);
    skilletHandle.position.set(1.95, 0.18, 0);
    skilletHandle.rotation.z = 0.08;
    skilletGroup.add(skilletHandle);
    plinthGroup.add(skilletGroup);

    // Contact shadow disc right on plinth top (y = 0.22 + 0.015)
    const contactMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );
    const contactShadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.38, 32)), contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.235;
    scene.add(contactShadow);

    // Composite Burger Group (8 distinct vertical layer groups)
    const burgerGroup = new THREE.Group();
    burgerGroup.position.y = 0.24;
    scene.add(burgerGroup);

    // Layer 0: Bottom Brioche Heel (LatheGeometry)
    const heelPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.92, 0.0),
      new THREE.Vector2(1.04, 0.06),
      new THREE.Vector2(1.06, 0.18),
      new THREE.Vector2(1.02, 0.27),
      new THREE.Vector2(0.0, 0.27),
    ];
    const heelGeo = trackGeo(new THREE.LatheGeometry(heelPts, 36));
    const bunMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: bunColorTex,
        bumpMap: bunBumpTex,
        bumpScale: 0.018,
        roughness: 0.62,
        metalness: 0.02,
      })
    );
    const heelGroup = new THREE.Group();
    const heelMesh = new THREE.Mesh(heelGeo, bunMat);
    heelMesh.castShadow = !isSoftwareGl;
    heelMesh.receiveShadow = !isSoftwareGl;
    heelGroup.add(heelMesh);
    burgerGroup.add(heelGroup);

    // Layer 1: House Ember Sauce Ring + Drips
    const sauceGroup = new THREE.Group();
    const sauceMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd96b27,
        roughness: 0.18,
        metalness: 0.0,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      })
    );
    const sauceDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.98, 1.0, 0.06, 32)),
      sauceMat
    );
    sauceDisc.position.y = 0.03;
    sauceGroup.add(sauceDisc);
    burgerGroup.add(sauceGroup);

    // Layer 2: Shredded Iceberg Lettuce Ring
    const lettuceGroup = new THREE.Group();
    const lettuceMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x629936,
        roughness: 0.56,
        metalness: 0.0,
      })
    );
    const lettuceGeo = trackGeo(new THREE.TorusGeometry(0.76, 0.18, 12, 32));
    lettuceGeo.rotateX(Math.PI / 2);
    const lPos = lettuceGeo.attributes.position;
    for (let i = 0; i < lPos.count; i++) {
      const x = lPos.getX(i);
      const z = lPos.getZ(i);
      const wave = Math.sin(x * 7) * Math.cos(z * 7) * 0.055;
      lPos.setY(i, lPos.getY(i) * 0.45 + wave + 0.07);
    }
    lettuceGeo.computeVertexNormals();
    const lettuceMesh = new THREE.Mesh(lettuceGeo, lettuceMat);
    lettuceMesh.castShadow = !isSoftwareGl;
    lettuceGroup.add(lettuceMesh);
    burgerGroup.add(lettuceGroup);

    // Layer 3: Lower Smash Patty (lacy irregular crust)
    const pattyGeo = trackGeo(new THREE.CylinderGeometry(1.08, 1.06, 0.16, 42, 2));
    const pPos = pattyGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const px = pPos.getX(i);
      const pz = pPos.getZ(i);
      const r = Math.hypot(px, pz);
      if (r > 0.7) {
        const ang = Math.atan2(pz, px);
        const lacy = 1 + 0.08 * Math.sin(ang * 11) + 0.04 * Math.cos(ang * 19);
        pPos.setX(i, px * lacy);
        pPos.setZ(i, pz * lacy);
      }
    }
    pattyGeo.computeVertexNormals();
    const pattyMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: pattyColorTex,
        bumpMap: pattyBumpTex,
        bumpScale: 0.045,
        roughness: 0.84,
        metalness: 0.04,
      })
    );
    const patty1Group = new THREE.Group();
    const patty1Mesh = new THREE.Mesh(pattyGeo, pattyMat);
    patty1Mesh.position.y = 0.08;
    patty1Mesh.castShadow = !isSoftwareGl;
    patty1Mesh.receiveShadow = !isSoftwareGl;
    patty1Group.add(patty1Mesh);
    burgerGroup.add(patty1Group);

    // Layer 4: Melted Cheese Drape
    const cheeseGroup = new THREE.Group();
    const cheeseMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf0a824,
        roughness: 0.28,
        metalness: 0.0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
      })
    );
    const cheeseGeo = trackGeo(new THREE.BoxGeometry(1.92, 0.045, 1.92, 10, 1, 10));
    const cPos = cheeseGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const cx = cPos.getX(i);
      const cz = cPos.getZ(i);
      const distEdge = Math.max(Math.abs(cx), Math.abs(cz));
      if (distEdge > 0.78) {
        const droop = Math.pow((distEdge - 0.78) / 0.2, 1.5) * 0.22;
        cPos.setY(i, cPos.getY(i) - droop);
      }
    }
    cheeseGeo.computeVertexNormals();
    const cheeseMesh = new THREE.Mesh(cheeseGeo, cheeseMat);
    cheeseMesh.rotation.y = Math.PI / 5;
    cheeseMesh.position.y = 0.03;
    cheeseMesh.castShadow = !isSoftwareGl;
    cheeseGroup.add(cheeseMesh);
    burgerGroup.add(cheeseGroup);

    // Layer 5: Upper Smash Patty / Variant Core + Optional Bacon/Mushroom
    const patty2Group = new THREE.Group();
    const patty2Mesh = new THREE.Mesh(pattyGeo, pattyMat);
    patty2Mesh.position.y = 0.08;
    patty2Mesh.castShadow = !isSoftwareGl;
    patty2Group.add(patty2Mesh);

    const baconMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x7b2c1d, roughness: 0.44, metalness: 0.05 })
    );
    const baconGroup = new THREE.Group();
    for (let b = 0; b < 3; b++) {
      const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.72, 0.05, 0.32)), baconMat);
      strip.position.set(0, 0.19, (b - 1) * 0.38);
      strip.rotation.y = (b - 1) * 0.22;
      baconGroup.add(strip);
    }
    patty2Group.add(baconGroup);

    const mushroomMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5c4230, roughness: 0.42, metalness: 0.05 })
    );
    const mushroomGroup = new THREE.Group();
    for (let m = 0; m < 7; m++) {
      const ang = (m / 7) * Math.PI * 2;
      const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 12, 10)), mushroomMat);
      cap.scale.set(1.2, 0.55, 1.0);
      cap.position.set(Math.cos(ang) * 0.55, 0.18, Math.sin(ang) * 0.55);
      mushroomGroup.add(cap);
    }
    patty2Group.add(mushroomGroup);
    burgerGroup.add(patty2Group);

    // Layer 6: Pickles, Onions, Jalapenos
    const toppingsGroup = new THREE.Group();
    const pickleMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x4b6e26, roughness: 0.35, metalness: 0.0 })
    );
    const onionMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9c2a3, roughness: 0.4, metalness: 0.0 })
    );
    const jalapenoMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2d5e24, roughness: 0.32, metalness: 0.0 })
    );

    const pickleGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 20));
    for (let p = 0; p < 4; p++) {
      const ang = (p / 4) * Math.PI * 2 + 0.3;
      const pk = new THREE.Mesh(pickleGeo, pickleMat);
      pk.position.set(Math.cos(ang) * 0.46, 0.03, Math.sin(ang) * 0.46);
      pk.castShadow = !isSoftwareGl;
      toppingsGroup.add(pk);
    }
    const onionGeo = trackGeo(new THREE.TorusGeometry(0.45, 0.045, 10, 24));
    onionGeo.rotateX(Math.PI / 2);
    for (let o = 0; o < 2; o++) {
      const on = new THREE.Mesh(onionGeo, onionMat);
      on.position.set(o === 0 ? -0.18 : 0.2, 0.08, o === 0 ? 0.1 : -0.15);
      toppingsGroup.add(on);
    }

    const jalapenoGroup = new THREE.Group();
    const jalGeo = trackGeo(new THREE.TorusGeometry(0.18, 0.045, 8, 16));
    jalGeo.rotateX(Math.PI / 2);
    for (let j = 0; j < 5; j++) {
      const ang = (j / 5) * Math.PI * 2;
      const jl = new THREE.Mesh(jalGeo, jalapenoMat);
      jl.position.set(Math.cos(ang) * 0.45, 0.11, Math.sin(ang) * 0.45);
      jalapenoGroup.add(jl);
    }
    toppingsGroup.add(jalapenoGroup);
    burgerGroup.add(toppingsGroup);

    // Layer 7: Top Brioche Crown + InstancedMesh Sesame Seeds
    const crownGroup = new THREE.Group();
    const crownPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.03, 0.0),
      new THREE.Vector2(1.08, 0.1),
      new THREE.Vector2(1.0, 0.28),
      new THREE.Vector2(0.75, 0.46),
      new THREE.Vector2(0.38, 0.56),
      new THREE.Vector2(0.0, 0.58),
    ];
    const crownGeo = trackGeo(new THREE.LatheGeometry(crownPts, 36));
    const crownMesh = new THREE.Mesh(crownGeo, bunMat);
    crownMesh.castShadow = !isSoftwareGl;
    crownMesh.receiveShadow = !isSoftwareGl;
    crownGroup.add(crownMesh);

    // 48 Sesame seeds via InstancedMesh
    const seedGeo = trackGeo(new THREE.SphereGeometry(0.024, 6, 6));
    seedGeo.scale(1.5, 0.55, 0.9);
    const seedMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf4dfb4, roughness: 0.65, metalness: 0.0 })
    );
    const seeds = new THREE.InstancedMesh(seedGeo, seedMat, 48);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 48; i++) {
      const phi = (i / 48) * Math.PI * 2 * 3.7;
      const rFrac = 0.18 + ((i * 7) % 19) / 26;
      const rx = Math.cos(phi) * rFrac * 0.85;
      const rz = Math.sin(phi) * rFrac * 0.85;
      const rDist = Math.hypot(rx, rz);
      const ySurf = 0.57 * Math.max(0.15, 1 - Math.pow(rDist / 1.04, 2.1));
      dummy.position.set(rx, ySurf + 0.005, rz);
      dummy.rotation.set(rz * 0.4, phi, -rx * 0.4);
      const sScale = 0.85 + ((i * 13) % 10) * 0.03;
      dummy.scale.setScalar(sScale);
      dummy.updateMatrix();
      seeds.setMatrixAt(i, dummy.matrix);
    }
    seeds.instanceMatrix.needsUpdate = true;
    seeds.computeBoundingSphere();
    crownGroup.add(seeds);
    burgerGroup.add(crownGroup);

    const layers = [
      heelGroup,
      sauceGroup,
      lettuceGroup,
      patty1Group,
      cheeseGroup,
      patty2Group,
      toppingsGroup,
      crownGroup,
    ];
    const baseLayerY = [0, 0.27, 0.33, 0.45, 0.61, 0.66, 0.83, 0.92];
    const explodeStepY = [0, 0.16, 0.34, 0.56, 0.78, 1.0, 1.24, 1.48];

    const applyVariant = (v: BurgerVariantId) => {
      baconGroup.visible = v === 'bacon';
      mushroomGroup.visible = v === 'truffle';
      jalapenoGroup.visible = v === 'fire';
      sauceMat.color.setHex(
        v === 'truffle' ? 0xd8cdb8 : v === 'fire' ? 0xb52b17 : 0xd96b27
      );
      cheeseMat.color.setHex(
        v === 'truffle' ? 0xe8d9b0 : v === 'fire' ? 0xf5ecd0 : 0xf0a824
      );
      if (v === 'chicken') {
        pattyColorTex.needsUpdate = true;
        pattyMat.color.setHex(0xd48e3b);
      } else if (v === 'garden') {
        pattyMat.color.setHex(0x6e5e46);
      } else {
        pattyMat.color.setHex(0xffffff);
      }
    };

    const applyPlinth = (p: PlinthMode) => {
      basaltSlab.visible = p === 'basalt';
      skilletGroup.visible = p === 'skillet';
    };

    applyVariantRef.current = applyVariant;
    applyPlinthRef.current = applyPlinth;
    applyVariant(variantRef.current);
    applyPlinth(plinthRef.current);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    onWebGLStateChange?.(true);

    // On-demand render scheduler + software WebGL afterDraw() pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        let needsMore = false;

        // Smooth explode interpolation
        const expDiff = Math.abs(curExplodeRef.current - targetExplodeRef.current);
        if (expDiff > 0.002) {
          curExplodeRef.current = isSoftwareGl
            ? targetExplodeRef.current
            : THREE.MathUtils.damp(curExplodeRef.current, targetExplodeRef.current, 9, dt);
          if (Math.abs(curExplodeRef.current - targetExplodeRef.current) > 0.002) {
            needsMore = true;
          } else {
            curExplodeRef.current = targetExplodeRef.current;
          }
        } else {
          curExplodeRef.current = targetExplodeRef.current;
        }

        const exp = curExplodeRef.current;
        for (let i = 0; i < layers.length; i++) {
          layers[i].position.y = baseLayerY[i] + explodeStepY[i] * exp;
        }

        // Smooth camera preset transition
        if (presetTransitionRef.current.active) {
          const preset = CAMERA_PRESETS[presetTransitionRef.current.preset];
          _targetPos.set(...preset.pos);
          _targetLook.set(...preset.target);
          if (isSoftwareGl) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            presetTransitionRef.current.active = false;
          } else {
            const k = 1 - Math.exp(-7 * dt);
            camera.position.lerp(_targetPos, k);
            controls.target.lerp(_targetLook, k);
            if (
              camera.position.distanceTo(_targetPos) < 0.02 &&
              controls.target.distanceTo(_targetLook) < 0.02
            ) {
              presetTransitionRef.current.active = false;
            } else {
              needsMore = true;
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    const onControlStart = () => {
      presetTransitionRef.current.active = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Initial render
    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTexture.dispose();
      bunColorTex.dispose();
      bunBumpTex.dispose();
      pattyColorTex.dispose();
      pattyBumpTex.dispose();
      stoneColorTex.dispose();
      stoneBumpTex.dispose();
      shadowTex.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#110E09] p-8 text-center">
        <p className="font-display text-2xl text-[#F6EEDC] mb-2">
          Visualização 3D Indisponível
        </p>
        <p className="font-sans-ui text-sm text-[#F6EEDC]/70 max-w-md">
          A aceleração por hardware ou o contexto WebGL foi interrompido. Recarregue a página ou
          explore as fotos de estúdio no catálogo de Burgers.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="three-burger-canvas"
      data-variant={variant}
      data-explode={explodeAmount.toFixed(2)}
      className={compact ? 'w-full h-full min-h-[380px]' : 'w-full h-full'}
    />
  );
}
