/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';
import {
  REGION_META,
  SPATIAL_EDGES,
  SPATIAL_NODES,
  SpatialNode,
  getNodeById,
} from '../data/spatialGraph.ts';
import {
  PhysicalSlabId,
  SlabSceneState,
  computeSlabPoses,
  getDestinationCameraPreset,
  isAnyPhysicalNode,
  isCompactPhysicalLayout,
  isIrisPhysicalNode,
  isStrataPhysicalNode,
} from '../data/physicalPages.ts';
import {
  PhysicalSlabSystem,
  SlabCameraProjectionPayload,
  SlabScreenRect,
} from './physicalSlabSystem.ts';
import { ChaosFragmentsSystem } from './chaosFragmentsSystem.ts';

export interface SpatialUniverseCanvasProps {
  selectedNodeId: string;
  focusedNodeId: string;
  flySeq: number;
  recenterSeq?: number;
  orderFactor: number;
  viewportOffsetRatio?: number;
  highlightedPath?: string[];
  /** Explicit hovered/keyboard-focused slab ID so Focus = Face brings it to 0 deg & 100% scale */
  focusedSlabId?: PhysicalSlabId | null;
  /** Optional smooth camera override used by the 5-step Guided Tour */
  cameraOverride?: {
    pos: [number, number, number];
    target: [number, number, number];
  } | null;
  /** Simplified light geometry mode on narrow mobile screens */
  simplifiedMobile?: boolean;
  onAnchorFrame?: (anchor: {
    x: number;
    y: number;
    visible: boolean;
    accentHex: string;
    nodeId: string;
  }) => void;
  onSelectNode: (nodeId: string) => void;
  onEnterNode: (nodeId: string) => void;
  onUserControl?: () => void;
  onCameraMove?: (pos: [number, number, number], target: [number, number, number]) => void;
  slabSceneState?: SlabSceneState;
  onSlabFrame?: (payload: SlabCameraProjectionPayload | null) => void;
  onWebglUnavailable?: (reason: string) => void;
  paused?: boolean;
}

const _vA = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _sph = new THREE.Spherical();
const _offsetVec = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function rectsOverlap(a: SlabScreenRect, b: SlabScreenRect, pad = 0): boolean {
  return (
    a.minX - pad < b.maxX &&
    a.maxX + pad > b.minX &&
    a.minY - pad < b.maxY &&
    a.maxY + pad > b.minY
  );
}

declare global {
  interface Window {
    __FIORA_LAYOUT_DIAG__?: {
      visibleSlabs: {
        id: string;
        screenRect: SlabScreenRect | null;
        effectiveScale: number;
        pointerEnabled: boolean;
        relativeYawDeg: number;
        relativePitchDeg: number;
      }[];
      overlapPairs: [string, string][];
      visibleNodeLabels: { id: string; label: string; x: number; y: number }[];
      labelsUnderSlabs: number;
      orbitAngles: { azimuthDeg: number; polarDeg: number };
      degradedQuality: boolean;
      fps: number;
    };
    __FIORA_SET_ORBIT__?: (yawDeg: number, pitchDeg: number) => void;
  }
}

export const SpatialUniverseCanvas: React.FC<SpatialUniverseCanvasProps> = ({
  selectedNodeId,
  focusedNodeId,
  flySeq,
  recenterSeq = 0,
  orderFactor,
  viewportOffsetRatio = 0,
  highlightedPath = [],
  focusedSlabId = null,
  cameraOverride = null,
  simplifiedMobile = false,
  onAnchorFrame,
  onSelectNode,
  onEnterNode,
  onUserControl,
  onCameraMove,
  slabSceneState,
  onSlabFrame,
  onWebglUnavailable,
  paused = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelContainerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState<number>(0);

  const propsRef = useRef({
    selectedNodeId,
    focusedNodeId,
    orderFactor,
    viewportOffsetRatio,
    highlightedPath,
    focusedSlabId,
    cameraOverride,
    simplifiedMobile,
    onAnchorFrame,
    onSelectNode,
    onEnterNode,
    onUserControl,
    onCameraMove,
    slabSceneState,
    onSlabFrame,
    onWebglUnavailable,
    paused,
  });
  propsRef.current = {
    selectedNodeId,
    focusedNodeId,
    orderFactor,
    viewportOffsetRatio,
    highlightedPath,
    focusedSlabId,
    cameraOverride,
    simplifiedMobile,
    onAnchorFrame,
    onSelectNode,
    onEnterNode,
    onUserControl,
    onCameraMove,
    slabSceneState,
    onSlabFrame,
    onWebglUnavailable,
    paused,
  };

  const flightRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
    startTime: number;
    duration: number;
    startPos: THREE.Vector3;
    startLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(0, 12, 92),
    targetLook: new THREE.Vector3(0, 1, 0),
    startTime: 0,
    duration: 0.85,
    startPos: new THREE.Vector3(0, 12, 92),
    startLook: new THREE.Vector3(0, 1, 0),
  });

  const triggerFlightRef = useRef<((nodeId: string, instant?: boolean) => void) | null>(null);
  const flyToCustomRef = useRef<
    ((pos: [number, number, number], target: [number, number, number], instant?: boolean) => void) | null
  >(null);
  const prevSlabModeRef = useRef<string | undefined>(slabSceneState?.mode);

  useEffect(() => {
    if (cameraOverride) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      flyToCustomRef.current?.(cameraOverride.pos, cameraOverride.target, reduced);
      return;
    }
    if (triggerFlightRef.current) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      triggerFlightRef.current(focusedNodeId, reduced);
    }
  }, [focusedNodeId, flySeq, recenterSeq, cameraOverride]);

  useEffect(() => {
    const nextMode = slabSceneState?.mode;
    if (prevSlabModeRef.current !== undefined && prevSlabModeRef.current !== nextMode && !cameraOverride) {
      if (triggerFlightRef.current) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        triggerFlightRef.current(focusedNodeId, reduced);
      }
    }
    prevSlabModeRef.current = nextMode;
  }, [focusedNodeId, slabSceneState?.mode, cameraOverride]);

  useEffect(() => {
    const container = mountRef.current;
    const labelContainer = labelContainerRef.current;
    if (!container || !labelContainer) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      const msg = 'WebGL rendering is unavailable in this browser.';
      setWebglError(msg);
      propsRef.current.onWebglUnavailable?.(msg);
      return;
    }

    setWebglError(null);
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, propsRef.current.simplifiedMobile ? 1.5 : 2)
    );
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('role', 'application');
    renderer.domElement.setAttribute(
      'aria-label',
      'FIORA 3D spatial universe. Drag to orbit, scroll to zoom, double click empty space to re-centre, or toggle Reading view.'
    );

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      const msg = 'Graphics context paused. Switched cleanly to 2D Reading view.';
      setWebglError(msg);
      propsRef.current.onWebglUnavailable?.(msg);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    // Scene, soft fog & studio PMREM reflections
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070d17);
    scene.fog = new THREE.FogExp2(0x070d17, 0.0048);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.5, 420);
    camera.position.set(0, 12, 92);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 12;
    controls.maxDistance = 165;
    controls.target.set(0, 1, 0);
    // Unlimited 360 degree navigation ring (no clamps)
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = 0.1;
    controls.maxPolarAngle = Math.PI - 0.1;
    controls.update();

    // Lighting Rig — at most 2 localized glow PointLights per view (D2)
    const hemi = new THREE.HemisphereLight(0x9fc4ee, 0x0b1220, 0.78);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffdcb0, 1.85);
    keyLight.position.set(-48, 56, 44);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x3de6d0, 1.35);
    rimLight.position.set(55, 22, -36);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xe59a38, 1.15, 95, 1.6);
    fillLight.position.set(-36, 8, 10);
    scene.add(fillLight);

    const irisGlow = new THREE.PointLight(0x0dd3bc, 1.15, 95, 1.6);
    irisGlow.position.set(36, 8, 10);
    scene.add(irisGlow);

    // =======================================================================
    // REGION ARCHITECTURAL LAYERS (D1 Layer Primitive inside Strata & Iris)
    // =======================================================================
    const disposeList: { dispose: () => void }[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposeList.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposeList.push(m);
      return m;
    };

    const archGroup = new THREE.Group();
    scene.add(archGroup);

    // 1. Strata — 4 translucent stacked amber architectural Layers
    [-8.5, -2.0, 4.5, 10.5].forEach((py, idx) => {
      const planeGeo = trackGeo(new THREE.EdgesGeometry(new THREE.PlaneGeometry(32, 26)));
      const lineMat = trackMat(
        new THREE.LineBasicMaterial({
          color: 0xe59a38,
          transparent: true,
          opacity: idx === 1 || idx === 2 ? 0.24 : 0.14,
        })
      );
      const frame = new THREE.LineSegments(planeGeo, lineMat);
      frame.rotation.x = Math.PI / 2;
      frame.position.set(-36, py, 2);
      archGroup.add(frame);

      const fillGeo = trackGeo(new THREE.PlaneGeometry(32, 26));
      const fillMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xe59a38,
          transparent: true,
          opacity: 0.025,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const fill = new THREE.Mesh(fillGeo, fillMat);
      fill.rotation.x = Math.PI / 2;
      fill.position.set(-36, py, 2);
      archGroup.add(fill);
    });

    // 2. Iris — Spatial floorplan grid & zone layer
    const irisGrid = new THREE.GridHelper(32, 10, 0x0dd3bc, 0x0dd3bc);
    irisGrid.position.set(36, -10.5, 2);
    const irisGridMats = Array.isArray(irisGrid.material)
      ? irisGrid.material
      : [irisGrid.material];
    irisGridMats.forEach((m, i) => {
      m.transparent = true;
      m.opacity = i === 0 ? 0.24 : 0.1;
      trackMat(m);
    });
    trackGeo(irisGrid.geometry);
    archGroup.add(irisGrid);

    const irisZoneGeo = trackGeo(new THREE.EdgesGeometry(new THREE.BoxGeometry(28, 14, 24)));
    const irisZoneMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x0dd3bc,
        transparent: true,
        opacity: 0.14,
      })
    );
    const irisZoneBox = new THREE.LineSegments(irisZoneGeo, irisZoneMat);
    irisZoneBox.position.set(36, 1, 2);
    archGroup.add(irisZoneBox);

    // 3. Approach — Delicate orbital ring unifying 5 dimensions
    const approachRingGeo = trackGeo(new THREE.TorusGeometry(11.4, 0.08, 10, 80));
    const approachRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb5c6dc,
        metalness: 0.85,
        roughness: 0.28,
        transparent: true,
        opacity: 0.35,
      })
    );
    const approachRing = new THREE.Mesh(approachRingGeo, approachRingMat);
    approachRing.rotation.x = Math.PI / 2;
    approachRing.position.set(0, 25, -6);
    archGroup.add(approachRing);

    // 4. Equatorial compass ring around Origin
    const originCompassGeo = trackGeo(new THREE.TorusGeometry(46, 0.07, 8, 128));
    const originCompassMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x93a7c1,
        transparent: true,
        opacity: 0.1,
      })
    );
    const originCompass = new THREE.Mesh(originCompassGeo, originCompassMat);
    originCompass.rotation.x = Math.PI / 2;
    originCompass.position.set(0, -12, 0);
    archGroup.add(originCompass);

    // =======================================================================
    // AMBIENT SIGNAL MOTES + D1 PRIMITIVE FIELD
    // =======================================================================
    const particleCount = propsRef.current.simplifiedMobile ? 160 : isSoftwareGl ? 280 : 440;
    const pChaos = new Float32Array(particleCount * 3);
    const pOrder = new Float32Array(particleCount * 3);
    const pPos = new Float32Array(particleCount * 3);
    const pCol = new Float32Array(particleCount * 3);

    const regionCenters = Object.values(REGION_META);
    const colorTmp = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
      const s1 = Math.sin(i * 12.9898 + 1.2) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 3.4) * 24634.6345;
      const s3 = Math.sin(i * 39.425 + 5.6) * 19283.1415;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      const theta = r1 * Math.PI * 2;
      const phi = Math.acos(2 * r2 - 1);
      const rad = 24 + r3 * 84;
      const cx = rad * Math.sin(phi) * Math.cos(theta);
      const cy = rad * Math.cos(phi) * 0.68;
      const cz = rad * Math.sin(phi) * Math.sin(theta);

      pChaos[i * 3] = cx;
      pChaos[i * 3 + 1] = cy;
      pChaos[i * 3 + 2] = cz;

      const reg = regionCenters[i % regionCenters.length];
      const oTheta = r1 * Math.PI * 2;
      const oPhi = Math.acos(2 * r2 - 1);
      const shellR = reg.id === 'origin' ? 5 + r3 * 10 : 8 + r3 * 14;
      pOrder[i * 3] = reg.center[0] + shellR * Math.sin(oPhi) * Math.cos(oTheta);
      pOrder[i * 3 + 1] = reg.center[1] + shellR * Math.cos(oPhi) * (reg.id === 'strata' ? 0.55 : 0.72);
      pOrder[i * 3 + 2] = reg.center[2] + shellR * Math.sin(oPhi) * Math.sin(oTheta);

      const initialOrder = propsRef.current.orderFactor;
      pPos[i * 3] = THREE.MathUtils.lerp(cx, pOrder[i * 3], initialOrder);
      pPos[i * 3 + 1] = THREE.MathUtils.lerp(cy, pOrder[i * 3 + 1], initialOrder);
      pPos[i * 3 + 2] = THREE.MathUtils.lerp(cz, pOrder[i * 3 + 2], initialOrder);

      colorTmp.set(reg.accentHex);
      pCol[i * 3] = colorTmp.r;
      pCol[i * 3 + 1] = colorTmp.g;
      pCol[i * 3 + 2] = colorTmp.b;
    }

    const moteCanvas = document.createElement('canvas');
    moteCanvas.width = 64;
    moteCanvas.height = 64;
    const moteCtx = moteCanvas.getContext('2d')!;
    const moteGrad = moteCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
    moteGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    moteGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.55)');
    moteGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    moteCtx.fillStyle = moteGrad;
    moteCtx.fillRect(0, 0, 64, 64);
    const moteTex = new THREE.CanvasTexture(moteCanvas);
    moteTex.colorSpace = THREE.SRGBColorSpace;
    disposeList.push(moteTex);

    const pGeo = trackGeo(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.68,
        map: moteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.48,
        alphaTest: 0.02,
        sizeAttenuation: true,
        depthWrite: false,
      })
    );
    const particlePoints = new THREE.Points(pGeo, pMat);
    scene.add(particlePoints);

    // Pure D1 Signal / Thread / Branch / Pulse / Beacon field
    const signalField = new ChaosFragmentsSystem(
      propsRef.current.simplifiedMobile ? 100 : isSoftwareGl ? 140 : 210,
      renderer.capabilities.getMaxAnisotropy(),
      propsRef.current.orderFactor
    );
    scene.add(signalField.mesh);

    // =======================================================================
    // D1 NODE PRIMITIVES (Strict Sphere + Subtle Orbital Ring ONLY)
    // =======================================================================
    interface NodeVisualRecord {
      node: SpatialNode;
      group: THREE.Group;
      coreMat: THREE.MeshStandardMaterial;
      ringMesh?: THREE.Mesh;
      haloMesh: THREE.Mesh;
      haloMat: THREE.MeshBasicMaterial;
      baseScale: number;
      hitMesh: THREE.Mesh;
      labelEl: HTMLButtonElement;
      phase: number;
    }

    const nodeRecords = new Map<string, NodeVisualRecord>();
    const hitMeshes: THREE.Mesh[] = [];
    const nodesGroup = new THREE.Group();
    scene.add(nodesGroup);

    const sphereCoreGeo = trackGeo(new THREE.SphereGeometry(1, 24, 24));
    const ringThinGeo = trackGeo(new THREE.TorusGeometry(1.55, 0.075, 10, 44));
    const ringOuterGeo = trackGeo(new THREE.TorusGeometry(2.15, 0.05, 10, 52));
    const haloGeo = trackGeo(new THREE.RingGeometry(1.35, 2.0, 32));
    const hitSphereGeo = trackGeo(new THREE.SphereGeometry(1, 10, 10));
    const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));

    labelContainer.innerHTML = '';

    SPATIAL_NODES.forEach((node, idx) => {
      const group = new THREE.Group();
      group.position.set(node.position[0], node.position[1], node.position[2]);

      const accent = new THREE.Color(node.accentHex);
      const isOrigin = node.id === 'fiora';
      const isProduct = node.type === 'product';
      const isHomeSecondary = node.id === 'approach' || node.id === 'insights';
      const isMajorHub =
        isOrigin ||
        isProduct ||
        isHomeSecondary ||
        node.id === 'about' ||
        node.id === 'contact';

      // Home visual hierarchy: Strata & Iris large & equal, Approach & Insights smaller
      const baseScale = isOrigin
        ? 2.4
        : isProduct
        ? 2.35
        : isHomeSecondary
        ? 1.45
        : isMajorHub
        ? 1.25
        : node.type === 'dimension'
        ? 1.05
        : 0.72;

      const coreMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: accent,
          emissive: accent,
          emissiveIntensity: isProduct || isOrigin ? 0.55 : isHomeSecondary ? 0.4 : 0.25,
          metalness: isMajorHub ? 0.65 : 0.35,
          roughness: isMajorHub ? 0.22 : 0.45,
          transparent: true,
          opacity: 1,
        })
      );

      const coreMesh = new THREE.Mesh(sphereCoreGeo, coreMat);
      coreMesh.scale.setScalar(baseScale);
      group.add(coreMesh);

      let ringMesh: THREE.Mesh | undefined;
      if (isOrigin || isProduct || isHomeSecondary || node.availability === 'live') {
        const ringMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: isOrigin ? 0x0dd3bc : accent,
            metalness: 0.9,
            roughness: 0.22,
            emissive: accent,
            emissiveIntensity: isMajorHub ? 0.28 : 0.12,
            transparent: true,
            opacity: isMajorHub ? 0.82 : 0.42,
          })
        );
        ringMesh = new THREE.Mesh(ringThinGeo, ringMat);
        ringMesh.scale.setScalar(baseScale * (isOrigin ? 1.1 : 1.0));
        ringMesh.rotation.x = isOrigin ? Math.PI / 3 : Math.PI / 2.2;
        group.add(ringMesh);
      }

      if (isOrigin) {
        const ring2Mat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xe59a38,
            metalness: 0.92,
            roughness: 0.2,
            emissive: 0xe59a38,
            emissiveIntensity: 0.3,
          })
        );
        const ring2 = new THREE.Mesh(ringOuterGeo, ring2Mat);
        ring2.scale.setScalar(baseScale * 1.04);
        ring2.rotation.y = Math.PI / 4;
        ring2.rotation.x = -Math.PI / 5;
        group.add(ring2);
      }

      const haloMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: accent,
          transparent: true,
          opacity: isProduct || isOrigin ? 0.26 : 0.0,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.scale.setScalar(baseScale * 1.25);
      haloMesh.name = 'halo';
      group.add(haloMesh);

      const hitMesh = new THREE.Mesh(hitSphereGeo, hitMat);
      hitMesh.scale.setScalar(Math.max(2.0, baseScale * 1.8));
      hitMesh.userData = { nodeId: node.id };
      hitMesh.layers.set(1);
      group.add(hitMesh);
      hitMeshes.push(hitMesh);

      nodesGroup.add(group);

      // Short 1-3 word crisp world billboard label (suppressed when intersecting any slab)
      const labelEl = document.createElement('button');
      labelEl.type = 'button';
      labelEl.textContent = node.shortLabel || node.label;
      labelEl.dataset.nodeId = node.id;
      labelEl.style.position = 'absolute';
      labelEl.style.left = '0';
      labelEl.style.top = '0';
      labelEl.style.transform = 'translate(-50%, -130%)';
      labelEl.style.pointerEvents = 'auto';
      labelEl.style.whiteSpace = 'nowrap';
      labelEl.style.padding = isProduct ? '4px 10px' : '3px 7px';
      labelEl.style.borderRadius = '4px';
      labelEl.style.fontFamily = '"Plus Jakarta Sans", sans-serif';
      labelEl.style.fontSize = isProduct ? '13px' : '11.5px';
      labelEl.style.fontWeight = isProduct ? '700' : '600';
      labelEl.style.letterSpacing = '0.02em';
      labelEl.style.color = '#EEF3F8';
      labelEl.style.background = 'rgba(7, 13, 23, 0.90)';
      labelEl.style.border = `1px solid ${node.accentHex}70`;
      labelEl.style.cursor = 'pointer';
      labelEl.style.transition = 'opacity 160ms ease';
      labelEl.style.willChange = 'transform, opacity';
      labelEl.addEventListener('click', (ev) => {
        ev.stopPropagation();
        propsRef.current.onSelectNode(node.id);
      });
      labelEl.addEventListener('dblclick', (ev) => {
        ev.stopPropagation();
        propsRef.current.onEnterNode(node.id);
      });
      labelContainer.appendChild(labelEl);

      nodeRecords.set(node.id, {
        node,
        group,
        coreMat,
        ringMesh,
        haloMesh,
        haloMat,
        baseScale,
        hitMesh,
        labelEl,
        phase: idx * 0.61,
      });
    });

    // =======================================================================
    // THREADS (Curved Bezier arcs + straight intra-cluster links)
    // =======================================================================
    interface EdgeVisualRecord {
      edge: (typeof SPATIAL_EDGES)[number];
      mat: THREE.LineBasicMaterial;
      curve?: THREE.QuadraticBezierCurve3;
      pA: THREE.Vector3;
      pB: THREE.Vector3;
    }

    const edgeRecords: EdgeVisualRecord[] = [];
    const edgesGroup = new THREE.Group();
    scene.add(edgesGroup);

    SPATIAL_EDGES.forEach((edge) => {
      const a = getNodeById(edge.source);
      const b = getNodeById(edge.target);
      if (!a || !b) return;
      const pA = new THREE.Vector3(...a.position);
      const pB = new THREE.Vector3(...b.position);
      const isCross = edge.relationshipType === 'cross-domain';

      let curve: THREE.QuadraticBezierCurve3 | undefined;
      let points: THREE.Vector3[];

      if (isCross) {
        const mid = pA.clone().add(pB).multiplyScalar(0.5);
        mid.y += Math.min(16, pA.distanceTo(pB) * 0.22);
        curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
        points = curve.getPoints(24);
      } else {
        points = [pA, pB];
      }

      const geo = trackGeo(new THREE.BufferGeometry().setFromPoints(points));
      const baseColor = isCross
        ? 0xf0c27d
        : a.region === 'strata' || b.region === 'strata'
        ? 0xe59a38
        : a.region === 'iris' || b.region === 'iris'
        ? 0x0dd3bc
        : 0x93a7c1;

      const mat = trackMat(
        new THREE.LineBasicMaterial({
          color: baseColor,
          transparent: true,
          opacity: isCross ? 0.22 : 0.16,
          depthWrite: false,
        })
      );
      const line = new THREE.Line(geo, mat);
      edgesGroup.add(line);
      edgeRecords.push({ edge, mat, curve, pA, pB });
    });

    // Traveling Signal pulses along active Threads
    const MAX_PULSES = 24;
    const pulseGeo = trackGeo(new THREE.SphereGeometry(0.28, 8, 8));
    const pulseMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xeef3f8 }));
    const pulseMesh = new THREE.InstancedMesh(pulseGeo, pulseMat, MAX_PULSES);
    pulseMesh.frustumCulled = false;
    const _dummy = new THREE.Object3D();
    for (let i = 0; i < MAX_PULSES; i++) {
      _dummy.position.set(0, -9999, 0);
      _dummy.scale.setScalar(0.001);
      _dummy.updateMatrix();
      pulseMesh.setMatrixAt(i, _dummy.matrix);
    }
    pulseMesh.instanceMatrix.needsUpdate = true;
    scene.add(pulseMesh);

    const slabSystem = new PhysicalSlabSystem(renderer.capabilities.getMaxAnisotropy());
    scene.add(slabSystem.root);
    const getNodeWorldTuple = (nid: string): [number, number, number] | undefined => {
      const n = getNodeById(nid);
      return n ? n.position : undefined;
    };

    // =======================================================================
    // CAMERA FLIGHT CONTROLLER (600-900ms eased flights + dynamic OrbitLimits)
    // =======================================================================
    const flyToCustom = (
      posTuple: [number, number, number],
      targetTuple: [number, number, number],
      instant = false
    ) => {
      const dest = new THREE.Vector3(...posTuple);
      const look = new THREE.Vector3(...targetTuple);

      if (instant) {
        flightRef.current.active = false;
        camera.position.copy(dest);
        controls.target.copy(look);
        controls.update();
        return;
      }

      flightRef.current = {
        active: true,
        startPos: camera.position.clone(),
        startLook: controls.target.clone(),
        targetPos: dest,
        targetLook: look,
        startTime: performance.now() / 1000,
        duration: 0.78,
      };
    };
    flyToCustomRef.current = flyToCustom;

    const startFlight = (nodeId: string, instant = false) => {
      const targetNode = getNodeById(nodeId) || getNodeById('fiora')!;
      const slabMode = propsRef.current.slabSceneState?.mode;
      const selNodeId = propsRef.current.selectedNodeId;

      let look = new THREE.Vector3(...targetNode.position);
      let dest: THREE.Vector3;

      const curW = Math.max(1, container.clientWidth);
      const curH = Math.max(1, container.clientHeight);

      if (slabMode && slabMode !== 'none') {
        if (slabMode === 'strata' && !isStrataPhysicalNode(nodeId) && isStrataPhysicalNode(selNodeId)) {
          const preset = getDestinationCameraPreset('strata', selNodeId, curW, curH);
          dest = new THREE.Vector3(...preset.pos);
          look = new THREE.Vector3(...preset.target);
        } else if (slabMode === 'iris' && !isIrisPhysicalNode(nodeId) && isIrisPhysicalNode(selNodeId)) {
          const preset = getDestinationCameraPreset('iris', selNodeId, curW, curH);
          dest = new THREE.Vector3(...preset.pos);
          look = new THREE.Vector3(...preset.target);
        } else {
          const preset = getDestinationCameraPreset(slabMode, nodeId, curW, curH);
          dest = new THREE.Vector3(...preset.pos);
          look = new THREE.Vector3(...preset.target);
        }
      } else {
        const dir = targetNode.cameraDir
          ? new THREE.Vector3(...targetNode.cameraDir).normalize()
          : new THREE.Vector3(targetNode.position[0] >= 0 ? 0.3 : -0.3, 0.35, 0.9).normalize();
        dest = look.clone().addScaledVector(dir, targetNode.focusDistance);
      }



      if (instant) {
        flightRef.current.active = false;
        camera.position.copy(dest);
        controls.target.copy(look);
        controls.update();
        return;
      }

      const dist = camera.position.distanceTo(dest);
      // Calibrated 600-900ms eased flights (D4)
      const duration = THREE.MathUtils.clamp(0.62 + dist * 0.004, 0.62, 0.9);
      flightRef.current = {
        active: true,
        startPos: camera.position.clone(),
        startLook: controls.target.clone(),
        targetPos: dest,
        targetLook: look,
        startTime: performance.now() / 1000,
        duration,
      };
    };
    triggerFlightRef.current = startFlight;

    if (propsRef.current.cameraOverride) {
      flyToCustom(
        propsRef.current.cameraOverride.pos,
        propsRef.current.cameraOverride.target,
        true
      );
    } else if (propsRef.current.focusedNodeId && propsRef.current.focusedNodeId !== 'fiora') {
      startFlight(propsRef.current.focusedNodeId, true);
    } else if (propsRef.current.slabSceneState?.mode === 'home') {
      startFlight('fiora', true);
    }

    // Orbit diagnostic sweep hook (clamped strictly inside active OrbitControls bounds!)
    window.__FIORA_SET_ORBIT__ = (yawDeg: number, pitchDeg: number) => {
      flightRef.current.active = false;
      const dist = Math.max(12, camera.position.distanceTo(controls.target));
      const baseTheta = 0; // rest camera looks along -Z from +Z
      const basePhi = Math.PI / 2 - THREE.MathUtils.degToRad(5);
      const clampedAz = THREE.MathUtils.clamp(
        baseTheta + THREE.MathUtils.degToRad(yawDeg),
        controls.minAzimuthAngle,
        controls.maxAzimuthAngle
      );
      const clampedPol = THREE.MathUtils.clamp(
        basePhi + THREE.MathUtils.degToRad(pitchDeg),
        controls.minPolarAngle,
        controls.maxPolarAngle
      );
      _sph.set(dist, clampedPol, clampedAz);
      _offsetVec.setFromSpherical(_sph);
      camera.position.copy(controls.target).add(_offsetVec);
      controls.update();
      camera.updateMatrixWorld(true);
    };

    const onControlStart = () => {
      flightRef.current.active = false;
      propsRef.current.onUserControl?.();
    };
    controls.addEventListener('start', onControlStart);

    // =======================================================================
    // RAYCASTING + EMPTY-CANVAS DOUBLE-CLICK TO RE-CENTRE (B2.5)
    // =======================================================================
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let hoveredId: string | null = null;
    let pointerDownPos = { x: 0, y: 0 };
    let lastMoveCheck = 0;

    const updateNdc = (ev: PointerEvent | MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickNode = (ev: PointerEvent | MouseEvent): string | null => {
      updateNdc(ev);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData?.nodeId as string) || null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveCheck < 45) return;
      lastMoveCheck = now;
      const hitId = pickNode(e);
      hoveredId = hitId;
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 6) return;
      const hitId = pickNode(e);
      if (hitId) {
        propsRef.current.onSelectNode(hitId);
      }
    };

    const onDoubleClick = (e: MouseEvent) => {
      const hitId = pickNode(e);
      if (hitId) {
        propsRef.current.onEnterNode(hitId);
      } else {
        // Double-click empty canvas re-centres camera cleanly to current destination
        if (propsRef.current.cameraOverride) {
          flyToCustom(
            propsRef.current.cameraOverride.pos,
            propsRef.current.cameraOverride.target,
            prefersReducedMotion
          );
        } else {
          startFlight(propsRef.current.focusedNodeId, prefersReducedMotion);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('dblclick', onDoubleClick);

    let lastCompact = isCompactPhysicalLayout(width, height);
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const nw = Math.max(1, container.clientWidth);
      const nh = Math.max(1, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      const nowCompact = isCompactPhysicalLayout(nw, nh);
      if (nowCompact !== lastCompact) {
        lastCompact = nowCompact;
        const sm = propsRef.current.slabSceneState?.mode;
        if (sm && sm !== 'none') {
          startFlight(propsRef.current.focusedNodeId, prefersReducedMotion);
        }
      }
    });
    ro.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pause animation when browser tab is hidden (D4)
    let pageHidden = document.hidden;
    const onVisChange = () => {
      pageHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisChange);

    // =======================================================================
    // MAIN RENDER LOOP (FPS monitor + quality scaling + layout diagnostics)
    // =======================================================================
    let frameId = 0;
    let disposed = false;
    let currentOrder = propsRef.current.orderFactor;
    let currentOffsetRatio = propsRef.current.viewportOffsetRatio || 0;
    let lastAppliedOffsetPx = NaN;
    let lastAppliedW = 0;
    let lastAppliedH = 0;
    let lastCamReport = 0;
    let lastTargetX = NaN;
    let lastTargetY = NaN;
    let lastTargetZ = NaN;
    let lastFrameTime = performance.now();
    let elapsed = 0;
    let fpsEma = 60;
    let lowFpsAccumSec = 0;
    let degradedQuality = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 70);
        return;
      }
      const poll = () => {
        if (disposed) return;
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 70);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const rawDt = (nowMs - lastFrameTime) / 1000;
      const dt = Math.min(0.05, rawDt);
      lastFrameTime = nowMs;

      if (propsRef.current.paused || pageHidden) {
        if (propsRef.current.paused) propsRef.current.onSlabFrame?.(null);
        frameId = window.setTimeout(tick, 180);
        return;
      }

      // GPU frame budget safeguard (degrade pixelRatio if <40fps for 2s on hardware GPU)
      if (!isSoftwareGl && rawDt > 0.002 && rawDt < 0.25) {
        const instFps = 1 / rawDt;
        fpsEma = fpsEma * 0.9 + instFps * 0.1;
        if (fpsEma < 40) {
          lowFpsAccumSec += rawDt;
          if (lowFpsAccumSec >= 2.0 && !degradedQuality) {
            degradedQuality = true;
            renderer.setPixelRatio(1);
            signalField.mesh.visible = false;
          }
        } else {
          lowFpsAccumSec = Math.max(0, lowFpsAccumSec - rawDt);
        }
      }

      if (!prefersReducedMotion) elapsed += dt;

      // 1. Eased camera flight
      const fl = flightRef.current;
      if (fl.active) {
        const rawT = Math.min(1, (nowMs / 1000 - fl.startTime) / fl.duration);
        const eased =
          rawT < 0.5
            ? 4 * rawT * rawT * rawT
            : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
        camera.position.lerpVectors(fl.startPos, fl.targetPos, eased);
        controls.target.lerpVectors(fl.startLook, fl.targetLook, eased);
        if (rawT >= 1) fl.active = false;
      }
      controls.update();

      // 1b. View offset (2D fallback only)
      const viewW = Math.max(1, renderer.domElement.clientWidth);
      const viewH = Math.max(1, renderer.domElement.clientHeight);
      const targetOffsetRatio = propsRef.current.viewportOffsetRatio || 0;
      currentOffsetRatio = prefersReducedMotion
        ? targetOffsetRatio
        : THREE.MathUtils.damp(currentOffsetRatio, targetOffsetRatio, 6.5, dt);
      const offsetPx = currentOffsetRatio * viewW;
      if (
        Number.isNaN(lastAppliedOffsetPx) ||
        Math.abs(offsetPx - lastAppliedOffsetPx) > 0.35 ||
        viewW !== lastAppliedW ||
        viewH !== lastAppliedH
      ) {
        lastAppliedOffsetPx = offsetPx;
        lastAppliedW = viewW;
        lastAppliedH = viewH;
        if (Math.abs(offsetPx) < 0.5) {
          camera.clearViewOffset();
        } else {
          camera.setViewOffset(viewW, viewH, offsetPx, 0, viewW, viewH);
        }
        camera.updateProjectionMatrix();
      }

      // 2. Chaos <-> Order particle field & D1 signals
      const targetOrder = propsRef.current.orderFactor;
      if (Math.abs(targetOrder - currentOrder) > 0.002) {
        currentOrder = prefersReducedMotion
          ? targetOrder
          : THREE.MathUtils.lerp(currentOrder, targetOrder, Math.min(1, dt * 4.5));
        const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < particleCount * 3; i++) {
          arr[i] = pChaos[i] + (pOrder[i] - pChaos[i]) * currentOrder;
        }
        posAttr.needsUpdate = true;
      }

      if (!prefersReducedMotion) {
        particlePoints.rotation.y = elapsed * 0.012;
        approachRing.rotation.z = elapsed * 0.07;
      }

      const selId = propsRef.current.selectedNodeId;
      const selNode = getNodeById(selId);
      const isHomeView = selId === 'fiora' && !propsRef.current.cameraOverride;
      const activeRegion = selNode?.region || 'origin';
      const activeId = hoveredId || selId;
      const ssFrame = propsRef.current.slabSceneState;
      const inActivePhysicalFrame = Boolean(
        ssFrame?.mode && ssFrame.mode !== 'none' && ssFrame.mode !== 'home'
      );
      signalField.update(
        currentOrder,
        elapsed,
        activeRegion,
        inActivePhysicalFrame,
        prefersReducedMotion
      );

      // 3. Update physical slabs FIRST so exact screenRects suppress overlapping 3D labels in the same frame!
      let slabPayload: SlabCameraProjectionPayload | null = null;
      const visibleSlabRects: { id: string; rect: SlabScreenRect }[] = [];

      if (propsRef.current.slabSceneState && !propsRef.current.cameraOverride) {
        const compactLayout = isCompactPhysicalLayout(viewW, viewH);
        const poses = computeSlabPoses(propsRef.current.slabSceneState, compactLayout);
        slabPayload = slabSystem.update(
          poses,
          getNodeWorldTuple,
          camera,
          viewW,
          viewH,
          dt,
          elapsed,
          prefersReducedMotion,
          propsRef.current.focusedSlabId || null
        );
        propsRef.current.onSlabFrame?.(slabPayload);

        for (const sid of Object.keys(slabPayload.slabs) as PhysicalSlabId[]) {
          const sp = slabPayload.slabs[sid];
          if (sp.visible && sp.screenRect) {
            visibleSlabRects.push({ id: sid, rect: sp.screenRect });
          }
        }
      } else {
        // Hide all slabs cleanly when in tour / none mode
        const offPoses = computeSlabPoses({ mode: 'none', focusedNodeId: 'fiora' }, false);
        slabSystem.update(offPoses, getNodeWorldTuple, camera, viewW, viewH, dt, elapsed, true, null);
        propsRef.current.onSlabFrame?.(null);
      }

      // 4. Edges & Traveling Signals
      const pathArr = propsRef.current.highlightedPath || [];
      const pathSet = new Set<string>(pathArr);
      const hasPath = pathArr.length > 1;
      const neighbors = new Set<string>();
      const activeEdges: EdgeVisualRecord[] = [];
      const pathEdgeSet = new Set<string>();
      for (let i = 0; i < edgeRecords.length; i++) {
        const er = edgeRecords[i];
        const inPath = pathSet.has(er.edge.source) && pathSet.has(er.edge.target);
        if (inPath) pathEdgeSet.add(er.edge.id);
        if (er.edge.source === activeId || er.edge.target === activeId) {
          neighbors.add(er.edge.source === activeId ? er.edge.target : er.edge.source);
          activeEdges.push(er);
        } else if (inPath) {
          activeEdges.push(er);
        }
      }

      for (let i = 0; i < edgeRecords.length; i++) {
        const er = edgeRecords[i];
        const isPathEdge = pathEdgeSet.has(er.edge.id);
        const isActiveEdge = er.edge.source === activeId || er.edge.target === activeId;
        const isCross = er.edge.relationshipType === 'cross-domain';
        const isHubEdge = er.edge.source === 'fiora' || er.edge.target === 'fiora';
        const srcNode = getNodeById(er.edge.source);
        const tgtNode = getNodeById(er.edge.target);
        const inActiveRegion =
          srcNode?.region === activeRegion && tgtNode?.region === activeRegion;

        const targetOpacity = isPathEdge
          ? 0.88
          : isActiveEdge
          ? 0.72
          : isHomeView && !hoveredId
          ? isHubEdge
            ? 0.34
            : isCross
            ? 0.08
            : 0.03
          : inActiveRegion
          ? 0.25
          : isCross
          ? 0.1
          : 0.03;
        er.mat.opacity += (targetOpacity - er.mat.opacity) * (prefersReducedMotion ? 1 : 0.14);
      }

      if (!prefersReducedMotion) {
        const pulseCount = Math.min(MAX_PULSES, activeEdges.length);
        for (let i = 0; i < MAX_PULSES; i++) {
          if (i < pulseCount) {
            const er = activeEdges[i];
            const t = (elapsed * 0.42 + i * 0.23) % 1;
            if (er.curve) er.curve.getPoint(t, _vA);
            else _vA.lerpVectors(er.pA, er.pB, t);
            _dummy.position.copy(_vA);
            _dummy.scale.setScalar(1);
          } else {
            _dummy.position.set(0, -9999, 0);
            _dummy.scale.setScalar(0.001);
          }
          _dummy.updateMatrix();
          pulseMesh.setMatrixAt(i, _dummy.matrix);
        }
        pulseMesh.instanceMatrix.needsUpdate = true;
      }

      // 5. Update Nodes & Labels (strictly 4 labelled nodes at Home, zero overlap with slabs)
      const w = viewW;
      const h = viewH;
      const placedLabels: { x: number; y: number; w: number; h: number }[] = [];
      const labelQueue: {
        rec: NodeVisualRecord;
        priority: number;
        sx: number;
        sy: number;
        isSel: boolean;
        isHov: boolean;
        isPath: boolean;
        isNeighbor: boolean;
        isMajor: boolean;
      }[] = [];

      let selScreenX = 0;
      let selScreenY = 0;
      let selVisible = false;
      let selAccent = '#EEF3F8';

      const HOME_ALLOWED_LABELS = new Set(['strata', 'iris', 'approach', 'insights']);

      nodeRecords.forEach((rec) => {
        const isSel = rec.node.id === selId;
        const isHov = rec.node.id === hoveredId;
        const isPath = pathSet.has(rec.node.id);
        const isNeighbor = neighbors.has(rec.node.id);
        const isInRegion = rec.node.region === activeRegion;
        const isHomeLandmark = HOME_ALLOWED_LABELS.has(rec.node.id);
        const isMajor =
          rec.node.id === 'fiora' ||
          isHomeLandmark ||
          rec.node.id === 'about' ||
          rec.node.id === 'contact';

        // Keep about/contact & sub-nodes quiet at Home overview so zero orbs clip at bottom border
        const hiddenAtHomeEdge =
          isHomeView && !hoveredId && (rec.node.id === 'about' || rec.node.id === 'contact');

        const emphasis =
          isSel || isHov
            ? 1.0
            : isPath
            ? 0.96
            : isHomeView && !hoveredId
            ? isHomeLandmark || rec.node.id === 'fiora'
              ? 0.96
              : hiddenAtHomeEdge
              ? 0.08
              : 0.1
            : isInRegion
            ? 0.8
            : isNeighbor
            ? 0.68
            : isHomeLandmark
            ? 0.45
            : 0.12;

        rec.coreMat.opacity += (emphasis - rec.coreMat.opacity) * 0.16;
        const emTarget = isSel
          ? 1.15
          : isHov
          ? 0.9
          : isPath
          ? 0.72
          : isHomeView
          ? isHomeLandmark || rec.node.id === 'fiora'
            ? 0.6
            : 0.04
          : isInRegion || isNeighbor
          ? 0.36
          : 0.08;
        rec.coreMat.emissiveIntensity += (emTarget - rec.coreMat.emissiveIntensity) * 0.16;

        const targetScale = isSel ? 1.2 : isHov ? 1.14 : isPath ? 1.08 : 1.0;
        rec.group.scale.lerp(_vC.set(targetScale, targetScale, targetScale), 0.14);

        if (rec.ringMesh && !prefersReducedMotion) {
          rec.ringMesh.rotation.z = elapsed * (isSel || isPath ? 0.5 : 0.18) + rec.phase;
        }
        rec.haloMesh.quaternion.copy(camera.quaternion);
        const haloTarget = isSel
          ? 0.8
          : isHov
          ? 0.54
          : isPath
          ? 0.4
          : isHomeView && (isHomeLandmark || rec.node.id === 'fiora')
          ? 0.28
          : isNeighbor
          ? 0.16
          : 0.0;
        rec.haloMat.opacity += (haloTarget - rec.haloMat.opacity) * 0.14;

        _proj.copy(rec.group.position).project(camera);
        const sx = (_proj.x * 0.5 + 0.5) * w;
        const sy = (-_proj.y * 0.5 + 0.5) * h;

        if (isSel) {
          selScreenX = sx;
          selScreenY = sy;
          selVisible = _proj.z > -1 && _proj.z < 1 && sx > -40 && sx < w + 40 && sy > -40 && sy < h + 40;
          selAccent = rec.node.accentHex;
        }

        const ss = propsRef.current.slabSceneState;
        const slabModeNow = ss?.mode;
        const inActivePhysical = Boolean(slabModeNow && slabModeNow !== 'none' && slabModeNow !== 'home');

        // A2: At Home, label strictly the 4 destinations (Strata, Iris, Approach, Insights)
        let wantsLabel = false;
        if (propsRef.current.cameraOverride) {
          wantsLabel = _proj.z > -1 && _proj.z < 1 && (isHomeLandmark || isSel || isHov);
        } else if (isHomeView && !hoveredId) {
          wantsLabel = _proj.z > -1 && _proj.z < 1 && isHomeLandmark;
        } else {
          const suppressInsideSlab =
            !isHov && !isSel && !isPath && inActivePhysical && (isInRegion || isAnyPhysicalNode(rec.node.id));
          wantsLabel =
            !suppressInsideSlab &&
            _proj.z > -1 &&
            _proj.z < 1 &&
            (isSel ||
              isHov ||
              isPath ||
              isHomeLandmark ||
              (!inActivePhysical && (isInRegion || isNeighbor)) ||
              hasPath);
        }

        if (!wantsLabel) {
          rec.labelEl.style.display = 'none';
          return;
        }

        const topSafeBound = inActivePhysical ? 104 : 64;
        const inBounds = sx > 28 && sx < w - 28 && sy > topSafeBound && sy < h - 72;
        if (!inBounds) {
          rec.labelEl.style.display = 'none';
          return;
        }

        const priority = isSel ? 100 : isHov ? 90 : isPath ? 80 : isHomeLandmark ? 72 : isMajor ? 60 : 35;
        labelQueue.push({
          rec,
          priority,
          sx,
          sy,
          isSel,
          isHov,
          isPath,
          isNeighbor,
          isMajor,
        });
      });

      if (propsRef.current.onAnchorFrame) {
        propsRef.current.onAnchorFrame({
          x: selScreenX,
          y: selScreenY,
          visible: selVisible,
          accentHex: selAccent,
          nodeId: selId,
        });
      }

      const diagVisibleLabels: { id: string; label: string; x: number; y: number }[] = [];
      let diagLabelsUnderSlabs = 0;

      labelQueue.sort((a, b) => b.priority - a.priority);
      for (let i = 0; i < labelQueue.length; i++) {
        const item = labelQueue[i];
        const txt = item.rec.labelEl.textContent || item.rec.node.label;
        const estW = Math.max(54, txt.length * 7.6 + 22);
        const estH = 26;
        const lx = item.sx - estW / 2;
        const ly = item.sy - 40;
        const labelRect: SlabScreenRect = {
          minX: lx,
          minY: ly,
          maxX: lx + estW,
          maxY: ly + estH,
        };

        // B2.9: Suppress ANY world label whose projected rect intersects ANY visible floating panel!
        let hiddenBySlab = false;
        for (let sIdx = 0; sIdx < visibleSlabRects.length; sIdx++) {
          if (rectsOverlap(labelRect, visibleSlabRects[sIdx].rect, 10)) {
            hiddenBySlab = true;
            break;
          }
        }
        if (hiddenBySlab) {
          item.rec.labelEl.style.display = 'none';
          continue;
        }

        // Prevent world-label to world-label overlap
        const forceShow = item.isSel || item.isHov;
        let collidesLabel = false;
        if (!forceShow) {
          for (let j = 0; j < placedLabels.length; j++) {
            const p = placedLabels[j];
            if (
              lx < p.x + p.w + 6 &&
              lx + estW + 6 > p.x &&
              ly < p.y + p.h + 6 &&
              ly + estH + 6 > p.y
            ) {
              collidesLabel = true;
              break;
            }
          }
        }
        if (collidesLabel) {
          item.rec.labelEl.style.display = 'none';
          continue;
        }

        placedLabels.push({ x: lx, y: ly, w: estW, h: estH });
        item.rec.labelEl.style.display = 'block';
        item.rec.labelEl.style.transform = `translate3d(${item.sx.toFixed(1)}px, ${(item.sy - 14).toFixed(1)}px, 0) translate(-50%, -100%)`;
        item.rec.labelEl.style.opacity =
          item.isSel || item.isHov
            ? '1'
            : item.isPath
            ? '0.96'
            : item.isMajor
            ? '0.94'
            : '0.72';
        item.rec.labelEl.style.borderColor =
          item.isSel || item.isPath ? item.rec.node.accentHex : `${item.rec.node.accentHex}70`;
        diagVisibleLabels.push({ id: item.rec.node.id, label: txt, x: item.sx, y: item.sy - 14 });
      }

      // Compute layout diagnostics for automated verification (B2.4 & B2.9)
      const overlapPairs: [string, string][] = [];
      for (let a = 0; a < visibleSlabRects.length; a++) {
        for (let b = a + 1; b < visibleSlabRects.length; b++) {
          if (rectsOverlap(visibleSlabRects[a].rect, visibleSlabRects[b].rect, 0)) {
            overlapPairs.push([visibleSlabRects[a].id, visibleSlabRects[b].id]);
          }
        }
      }
      _offsetVec.subVectors(camera.position, controls.target);
      _sph.setFromVector3(_offsetVec);

      window.__FIORA_LAYOUT_DIAG__ = {
        visibleSlabs: slabPayload
          ? (Object.values(slabPayload.slabs)
              .filter((s) => s.visible)
              .map((s) => ({
                id: s.id,
                screenRect: s.screenRect,
                effectiveScale: s.effectiveScale,
                pointerEnabled: s.pointerEnabled,
                relativeYawDeg: s.relativeYawDeg,
                relativePitchDeg: s.relativePitchDeg,
              })))
          : [],
        overlapPairs,
        visibleNodeLabels: diagVisibleLabels,
        labelsUnderSlabs: diagLabelsUnderSlabs,
        orbitAngles: {
          azimuthDeg: Number(THREE.MathUtils.radToDeg(_sph.theta).toFixed(1)),
          polarDeg: Number(THREE.MathUtils.radToDeg(_sph.phi).toFixed(1)),
        },
        degradedQuality,
        fps: Math.round(fpsEma),
      };

      if (propsRef.current.onCameraMove && nowMs - lastCamReport > 110) {
        const tx = controls.target.x;
        const ty = controls.target.y;
        const tz = controls.target.z;
        const moved =
          Number.isNaN(lastTargetX) ||
          Math.abs(tx - lastTargetX) > 0.05 ||
          Math.abs(ty - lastTargetY) > 0.05 ||
          Math.abs(tz - lastTargetZ) > 0.05;
        if (moved) {
          lastCamReport = nowMs;
          lastTargetX = tx;
          lastTargetY = ty;
          lastTargetZ = tz;
          propsRef.current.onCameraMove(
            [camera.position.x, camera.position.y, camera.position.z],
            [tx, ty, tz]
          );
        }
      }

      renderer.render(scene, camera);

      if (!disposed) {
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      triggerFlightRef.current = null;
      flyToCustomRef.current = null;
      delete window.__FIORA_SET_ORBIT__;
      delete window.__FIORA_LAYOUT_DIAG__;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('dblclick', onDoubleClick);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeList.forEach((item) => item.dispose());
      signalField.dispose();
      slabSystem.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [retryKey]);

  if (webglError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#070D17] text-[#EEF3F8]">
        <div className="max-w-md space-y-4 p-6 rounded-2xl border border-[#EEF3F8]/14 bg-[#0C1626]">
          <h2 className="font-display text-xl font-bold">3D Spatial View Unavailable</h2>
          <p className="text-sm text-[#B5C6DC] leading-relaxed">{webglError}</p>
          <button
            type="button"
            onClick={() => {
              setWebglError(null);
              setRetryKey((k) => k + 1);
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0DD3BC] text-[#06181A] inline-flex items-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry 3D View
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#070D17] overflow-hidden select-none">
      <div ref={mountRef} className="w-full h-full" />
      <div
        ref={labelContainerRef}
        className="absolute inset-0 pointer-events-none overflow-hidden"
      />
    </div>
  );
};
