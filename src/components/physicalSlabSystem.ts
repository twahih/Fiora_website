/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  ALL_PHYSICAL_SLAB_IDS,
  PHYSICAL_SLAB_SPECS,
  PhysicalSlabId,
  PhysicalSlabSpec,
  SlabPose,
} from '../data/physicalPages.ts';

export interface SlabScreenRect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface SlabFrameProjection {
  id: PhysicalSlabId;
  /** Exact CSS3DRenderer-matched matrix3d transform string for the slab's front HTML surface */
  transform: string;
  /** 0..1 visibility factor */
  frontOpacity: number;
  visible: boolean;
  /** False when faded past depth threshold or angled away */
  pointerEnabled: boolean;
  facingDot: number;
  /** Exact effective scale multiplier: screenRenderedPx / domCssPx */
  effectiveScale: number;
  /** Projected 2D viewport AABB for overlap & world-label suppression checks */
  screenRect: SlabScreenRect | null;
  relativeYawDeg: number;
  relativePitchDeg: number;
}

export interface SlabCameraProjectionPayload {
  viewTransform: string;
  cameraTransform: string;
  slabs: Record<PhysicalSlabId, SlabFrameProjection>;
}

interface SlabRuntime {
  spec: PhysicalSlabSpec;
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  bodyMat: THREE.MeshPhysicalMaterial;
  frontPlateMat: THREE.MeshStandardMaterial;
  rimGrooveMat: THREE.LineBasicMaterial;
  pinMat: THREE.MeshStandardMaterial;
  backMat: THREE.MeshStandardMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  stemLine: THREE.Line;
  stemPositions: Float32Array;
  stemMat: THREE.LineBasicMaterial;
  socketMesh: THREE.Mesh;
  nodeCollarDot: THREE.Mesh;
  frontAnchorObj: THREE.Object3D;
  curPos: THREE.Vector3;
  curQuat: THREE.Quaternion;
  curScale: number;
  curOpacity: number;
  curEmphasis: number;
  initialized: boolean;
}

const MAX_READABLE_YAW_RAD = THREE.MathUtils.degToRad(12);
const MAX_READABLE_PITCH_RAD = THREE.MathUtils.degToRad(8);

// Reusable math helpers (zero per-frame allocations)
const _targetPos = new THREE.Vector3();
const _targetQuat = new THREE.Quaternion();
const _camFaceQuat = new THREE.Quaternion();
const _offsetQuat = new THREE.Quaternion();
const _lookMat = new THREE.Matrix4();
const _upVec = new THREE.Vector3(0, 1, 0);
const _targetEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _worldFrontPos = new THREE.Vector3();
const _worldFrontNormal = new THREE.Vector3();
const _toCam = new THREE.Vector3();
const _scaleMat = new THREE.Matrix4();
const _combinedMat = new THREE.Matrix4();
const _socketWorld = new THREE.Vector3();
const _anchorWorld = new THREE.Vector3();
const _midWorld = new THREE.Vector3();
const _zAxis = new THREE.Vector3(0, 0, 1);

const _clusterPivot = new THREE.Vector3();
const _camHorizDir = new THREE.Vector3();
const _clusterForward = new THREE.Vector3();
const _clusterRight = new THREE.Vector3();

const _cornerLocal = new THREE.Vector3();
const _cornerWorld = new THREE.Vector3();

function eps(v: number): number {
  return Math.abs(v) < 1e-10 ? 0 : v;
}

function getCameraCSSMatrix(matrix: THREE.Matrix4): string {
  const e = matrix.elements;
  return (
    `matrix3d(` +
    `${eps(e[0])},${eps(-e[1])},${eps(e[2])},${eps(e[3])},` +
    `${eps(e[4])},${eps(-e[5])},${eps(e[6])},${eps(e[7])},` +
    `${eps(e[8])},${eps(-e[9])},${eps(e[10])},${eps(e[11])},` +
    `${eps(e[12])},${eps(-e[13])},${eps(e[14])},${eps(e[15])})`
  );
}

function getObjectCSSMatrix(matrix: THREE.Matrix4): string {
  const e = matrix.elements;
  return (
    `translate(-50%,-50%) matrix3d(` +
    `${eps(e[0])},${eps(e[1])},${eps(e[2])},${eps(e[3])},` +
    `${eps(-e[4])},${eps(-e[5])},${eps(-e[6])},${eps(-e[7])},` +
    `${eps(e[8])},${eps(e[9])},${eps(e[10])},${eps(e[11])},` +
    `${eps(e[12])},${eps(e[13])},${eps(e[14])},${eps(e[15])})`
  );
}

function createEtchedBackTexture(
  spec: PhysicalSlabSpec,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const cw = spec.isSecondary ? 384 : 512;
  const ch = Math.max(192, Math.round((spec.pxHeight / spec.pxWidth) * cw));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#08101C';
  ctx.fillRect(0, 0, cw, ch);

  ctx.strokeStyle = 'rgba(238, 243, 248, 0.025)';
  ctx.lineWidth = 1;
  for (let x = 0; x < cw; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ch);
    ctx.stroke();
  }

  const pad = 26;
  ctx.strokeStyle = spec.accentHex + '40';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, cw - pad * 2, ch - pad * 2);

  const brk = 20;
  ctx.strokeStyle = spec.accentHex + 'AA';
  ctx.lineWidth = 2;
  const corners = [
    [pad, pad, 1, 1],
    [cw - pad, pad, -1, 1],
    [pad, ch - pad, 1, -1],
    [cw - pad, ch - pad, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * brk);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * brk, cy);
    ctx.stroke();
  });

  ctx.strokeStyle = 'rgba(147, 167, 193, 0.11)';
  ctx.lineWidth = 1;
  const cx = cw / 2;
  const cy = ch / 2;
  ctx.beginPath();
  ctx.moveTo(pad + 28, cy);
  ctx.lineTo(cw - pad - 28, cy);
  ctx.moveTo(cx, pad + 28);
  ctx.lineTo(cx, ch - pad - 28);
  ctx.stroke();

  const rad = Math.min(cw, ch) * 0.18;
  ctx.strokeStyle = spec.accentHex + '55';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, rad * 0.45, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(238, 243, 248, 0.52)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 18px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(spec.title, cx, cy + rad + 26);

  ctx.fillStyle = spec.accentHex + '99';
  ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(spec.backEyebrow, cx, cy + rad + 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(3, 6, 12, 0.62)');
  grad.addColorStop(0.55, 'rgba(3, 6, 12, 0.22)');
  grad.addColorStop(1, 'rgba(3, 6, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class PhysicalSlabSystem {
  public readonly root = new THREE.Group();
  private readonly stemGroup = new THREE.Group();
  private readonly slabs = new Map<PhysicalSlabId, SlabRuntime>();
  private readonly disposables: { dispose: () => void }[] = [];
  private readonly shadowTex: THREE.CanvasTexture;

  constructor(maxAnisotropy: number) {
    this.root.name = 'physical-spatial-slabs';
    this.stemGroup.name = 'physical-slab-stems';
    this.shadowTex = createSoftShadowTexture();
    this.disposables.push(this.shadowTex);

    const pinGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12);
    pinGeo.rotateX(Math.PI / 2);
    this.disposables.push(pinGeo);

    const socketGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.12, 16);
    this.disposables.push(socketGeo);

    const dotGeo = new THREE.SphereGeometry(0.14, 12, 12);
    this.disposables.push(dotGeo);

    for (const id of ALL_PHYSICAL_SLAB_IDS) {
      const spec = PHYSICAL_SLAB_SPECS[id];
      const wWorld = spec.pxWidth * spec.worldPerPx;
      const hWorld = spec.pxHeight * spec.worldPerPx;
      const t = spec.thickness;
      const accentColor = new THREE.Color(spec.accentHex);

      const group = new THREE.Group();
      group.name = `slab-${id}`;

      const bodyGeo = new RoundedBoxGeometry(
        wWorld,
        hWorld,
        t,
        3,
        Math.min(spec.cornerRadius, t * 0.42)
      );
      this.disposables.push(bodyGeo);
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: 0x22334a,
        metalness: 0.78,
        roughness: 0.3,
        clearcoat: 0.25,
        clearcoatRoughness: 0.35,
        emissive: accentColor,
        emissiveIntensity: spec.isSecondary ? 0.04 : 0.06,
        transparent: true,
        opacity: 0,
      });
      this.disposables.push(bodyMat);
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      group.add(bodyMesh);

      const facePad = Math.max(0.08, spec.cornerRadius * 0.45);
      const frontGeo = new THREE.PlaneGeometry(wWorld - facePad, hWorld - facePad);
      this.disposables.push(frontGeo);
      const frontPlateMat = new THREE.MeshStandardMaterial({
        color: 0x0c1626,
        roughness: 0.78,
        metalness: 0.08,
        transparent: true,
        opacity: 0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      this.disposables.push(frontPlateMat);
      const frontPlate = new THREE.Mesh(frontGeo, frontPlateMat);
      frontPlate.position.z = t / 2 + 0.008;
      group.add(frontPlate);

      const grooveSrcGeo = new THREE.PlaneGeometry(wWorld - facePad * 0.55, hWorld - facePad * 0.55);
      const grooveGeo = new THREE.EdgesGeometry(grooveSrcGeo);
      grooveSrcGeo.dispose();
      this.disposables.push(grooveGeo);
      const rimGrooveMat = new THREE.LineBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      this.disposables.push(rimGrooveMat);
      const rimGroove = new THREE.LineSegments(grooveGeo, rimGrooveMat);
      rimGroove.position.z = t / 2 + 0.014;
      group.add(rimGroove);

      const pinMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        metalness: 0.9,
        roughness: 0.22,
        transparent: true,
        opacity: 0,
      });
      this.disposables.push(pinMat);
      const px = wWorld / 2 - facePad * 0.72;
      const py = hWorld / 2 - facePad * 0.72;
      [
        [-px, py],
        [px, py],
        [-px, -py],
        [px, -py],
      ].forEach(([x, y]) => {
        const pin = new THREE.Mesh(pinGeo, pinMat);
        pin.position.set(x, y, t / 2 + 0.004);
        pin.scale.setScalar(spec.isSecondary ? 0.65 : 0.9);
        group.add(pin);
      });

      const backTex = createEtchedBackTexture(spec, maxAnisotropy);
      this.disposables.push(backTex);
      const backGeo = new THREE.PlaneGeometry(wWorld - facePad * 0.6, hWorld - facePad * 0.6);
      this.disposables.push(backGeo);
      const backMat = new THREE.MeshStandardMaterial({
        map: backTex,
        roughness: 0.8,
        metalness: 0.14,
        transparent: true,
        opacity: 0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      this.disposables.push(backMat);
      const backPlate = new THREE.Mesh(backGeo, backMat);
      backPlate.rotation.y = Math.PI;
      backPlate.position.z = -(t / 2 + 0.008);
      group.add(backPlate);

      const shadowGeo = new THREE.PlaneGeometry(wWorld * 1.12, wWorld * 0.34);
      shadowGeo.rotateX(-Math.PI / 2);
      this.disposables.push(shadowGeo);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      this.disposables.push(shadowMat);
      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.position.set(0, -hWorld / 2 - 0.85, -0.3);
      group.add(shadowMesh);

      const socketMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        metalness: 0.85,
        roughness: 0.28,
        transparent: true,
        opacity: 0,
      });
      this.disposables.push(socketMat);
      const socketMesh = new THREE.Mesh(socketGeo, socketMat);
      socketMesh.position.set(0, -hWorld / 2 - 0.03, -t * 0.15);
      socketMesh.scale.setScalar(spec.isSecondary ? 0.72 : 1.0);
      group.add(socketMesh);

      const frontAnchorObj = new THREE.Object3D();
      frontAnchorObj.position.set(0, 0, t / 2 + 0.018);
      group.add(frontAnchorObj);

      const stemSegs = 12;
      const stemPositions = new Float32Array((stemSegs + 1) * 3);
      const stemGeo = new THREE.BufferGeometry();
      stemGeo.setAttribute('position', new THREE.BufferAttribute(stemPositions, 3));
      this.disposables.push(stemGeo);
      const stemMat = new THREE.LineBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      this.disposables.push(stemMat);
      const stemLine = new THREE.Line(stemGeo, stemMat);
      stemLine.frustumCulled = false;
      this.stemGroup.add(stemLine);

      const nodeCollarDot = new THREE.Mesh(
        dotGeo,
        new THREE.MeshBasicMaterial({
          color: accentColor,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      this.disposables.push(nodeCollarDot.material as THREE.Material);
      this.stemGroup.add(nodeCollarDot);

      group.visible = false;
      this.root.add(group);

      this.slabs.set(id, {
        spec,
        group,
        bodyMesh,
        bodyMat,
        frontPlateMat,
        rimGrooveMat,
        pinMat,
        backMat,
        shadowMat,
        stemLine,
        stemPositions,
        stemMat,
        socketMesh,
        nodeCollarDot,
        frontAnchorObj,
        curPos: new THREE.Vector3(0, -20, 0),
        curQuat: new THREE.Quaternion(),
        curScale: 0.1,
        curOpacity: 0,
        curEmphasis: 0,
        initialized: false,
      });
    }

    this.root.add(this.stemGroup);
  }

  public update(
    poses: Record<PhysicalSlabId, SlabPose>,
    getNodeWorldPos: (nodeId: string) => [number, number, number] | undefined,
    camera: THREE.PerspectiveCamera,
    viewportW: number,
    viewportH: number,
    dt: number,
    elapsed: number,
    prefersReducedMotion: boolean,
    focusedSlabId: PhysicalSlabId | null = null
  ): SlabCameraProjectionPayload {
    const halfW = viewportW / 2;
    const halfH = viewportH / 2;
    const fovPx = camera.projectionMatrix.elements[5] * halfH;

    let viewTransform = '';
    if (camera.view && camera.view.enabled) {
      viewTransform =
        `translate(${-camera.view.offsetX * (viewportW / camera.view.width)}px, ` +
        `${-camera.view.offsetY * (viewportH / camera.view.height)}px) ` +
        `scale(${camera.view.fullWidth / camera.view.width}, ${camera.view.fullHeight / camera.view.height})`;
    }

    const scaleByViewOffset =
      camera.view && camera.view.enabled ? camera.view.height / camera.view.fullHeight : 1;
    const cameraTransform =
      `perspective(${fovPx.toFixed(2)}px) ` +
      `scale(${scaleByViewOffset}) ` +
      `translateZ(${fovPx.toFixed(2)}px) ` +
      `${getCameraCSSMatrix(camera.matrixWorldInverse)} ` +
      `translate(${halfW.toFixed(1)}px, ${halfH.toFixed(1)}px)`;

    const outSlabs = {} as Record<PhysicalSlabId, SlabFrameProjection>;

    for (const id of ALL_PHYSICAL_SLAB_IDS) {
      const rt = this.slabs.get(id)!;
      const pose = poses[id];
      const spec = rt.spec;

      // 1. Orbit-aware cluster position (keeps card column + main panel overlap-free across +/-55 deg yaw)
      if (pose.clusterCenter && pose.localOffset) {
        _clusterPivot.set(
          pose.clusterCenter[0],
          pose.clusterCenter[1],
          pose.clusterCenter[2]
        );
        _camHorizDir.set(
          camera.position.x - _clusterPivot.x,
          0,
          camera.position.z - _clusterPivot.z
        );
        if (_camHorizDir.lengthSq() < 1e-4) _camHorizDir.set(0, 0, 1);
        else _camHorizDir.normalize();

        // Align shelf 100% toward camera horizontal azimuth so panels stay side-by-side at steep orbit angles
        const camAzimuth = Math.atan2(_camHorizDir.x, _camHorizDir.z);
        const shelfAzimuth = camAzimuth;
        _clusterForward.set(Math.sin(shelfAzimuth), 0, Math.cos(shelfAzimuth)).normalize();
        _clusterRight.crossVectors(_upVec, _clusterForward).normalize();

        _targetPos
          .copy(_clusterPivot)
          .addScaledVector(_clusterRight, pose.localOffset[0])
          .addScaledVector(_clusterForward, pose.localOffset[2]);
        _targetPos.y += pose.localOffset[1];
      } else {
        _targetPos.set(pose.position[0], pose.position[1], pose.position[2]);
      }

      // Extremely restrained breathing amplitude (respects reduced motion)
      if (!prefersReducedMotion && pose.visible) {
        const floatAmp = spec.isSecondary ? 0.05 : 0.07;
        const floatSpeed = spec.isSecondary ? 0.65 : 0.48;
        const phase = id === 'home-folio' ? 0 : id.length * 0.7;
        _targetPos.y += Math.sin(elapsed * floatSpeed + phase) * floatAmp;
      }

      // 2. Readability Cone (+/-12 deg yaw, +/-8 deg pitch) + Focus = Face (0 deg tilt, 100% scale)
      _lookMat.lookAt(camera.position, _targetPos, _upVec);
      _camFaceQuat.setFromRotationMatrix(_lookMat);

      const isFocused = focusedSlabId === id || (spec.tier === 1 && focusedSlabId === null);
      const goalYaw = isFocused
        ? 0
        : THREE.MathUtils.clamp(pose.relativeYaw, -MAX_READABLE_YAW_RAD, MAX_READABLE_YAW_RAD);
      const goalPitch = isFocused
        ? 0
        : THREE.MathUtils.clamp(pose.relativePitch, -MAX_READABLE_PITCH_RAD, MAX_READABLE_PITCH_RAD);
      const goalScale = !pose.visible
        ? 0.1
        : isFocused
        ? 1.0
        : pose.scale;

      _targetEuler.set(goalPitch, goalYaw, 0, 'YXZ');
      _offsetQuat.setFromEuler(_targetEuler);
      _targetQuat.copy(_camFaceQuat).multiply(_offsetQuat);

      if (!rt.initialized) {
        rt.curPos.copy(_targetPos);
        rt.curQuat.copy(_targetQuat);
        rt.curScale = goalScale;
        rt.curOpacity = pose.visible ? 1 : 0;
        rt.curEmphasis = pose.emphasis;
        rt.initialized = true;
      } else {
        // ~350ms smooth focus & placement easing
        const kFocus = prefersReducedMotion ? 1 : 1 - Math.exp(-9.0 * dt);
        const kFast = prefersReducedMotion ? 1 : 1 - Math.exp(-10.5 * dt);
        rt.curPos.lerp(_targetPos, kFocus);
        rt.curQuat.slerp(_targetQuat, kFocus);
        rt.curScale = THREE.MathUtils.lerp(rt.curScale, goalScale, kFocus);
        rt.curOpacity = THREE.MathUtils.lerp(rt.curOpacity, pose.visible ? 1 : 0, kFast);
        rt.curEmphasis = THREE.MathUtils.lerp(rt.curEmphasis, pose.emphasis, kFast);
      }

      const activeVis = rt.curOpacity > 0.025;
      rt.group.visible = activeVis;
      rt.stemLine.visible = activeVis;
      rt.nodeCollarDot.visible = activeVis;

      if (!activeVis) {
        outSlabs[id] = {
          id,
          transform: '',
          frontOpacity: 0,
          visible: false,
          pointerEnabled: false,
          facingDot: -1,
          effectiveScale: 0,
          screenRect: null,
          relativeYawDeg: 0,
          relativePitchDeg: 0,
        };
        continue;
      }

      rt.group.position.copy(rt.curPos);
      rt.group.quaternion.copy(rt.curQuat);
      rt.group.scale.setScalar(rt.curScale);
      rt.group.updateMatrixWorld(true);

      // Distance check & Far-Panel Fade (beyond 1.45 * restDist fades to 0.40 and disables clicks)
      rt.frontAnchorObj.getWorldPosition(_worldFrontPos);
      const camDist = Math.max(1, _worldFrontPos.distanceTo(camera.position));
      const farThreshold = spec.restDist * 1.45;
      const isTooFar = camDist > farThreshold;
      const farAlpha = isTooFar
        ? Math.max(0.4, 1 - (camDist - farThreshold) / (spec.restDist * 0.35))
        : 1.0;

      const emp = THREE.MathUtils.clamp(rt.curEmphasis, 0.3, 1.0);
      const o = rt.curOpacity * farAlpha;
      const bodyAlpha = spec.tier === 2 && emp < 0.5 ? o * 0.45 : o;

      rt.bodyMat.opacity = bodyAlpha;
      rt.frontPlateMat.opacity = bodyAlpha;
      rt.backMat.opacity = bodyAlpha;
      rt.rimGrooveMat.opacity =
        o *
        (spec.tier === 2
          ? 0.2 + 0.58 * emp
          : 0.34 + 0.28 * emp);
      rt.pinMat.opacity = bodyAlpha * 0.72;
      rt.shadowMat.opacity = o * (spec.tier === 2 ? 0.12 : 0.26 * emp);
      (rt.socketMesh.material as THREE.MeshStandardMaterial).opacity = bodyAlpha * 0.85;
      (rt.nodeCollarDot.material as THREE.MeshBasicMaterial).opacity = bodyAlpha * 0.76;
      rt.stemMat.opacity = o * (spec.tier === 2 ? 0.18 + 0.45 * emp : 0.46);

      // Architectural curved stem from socket -> anchor 3D node
      const anchorTuple = getNodeWorldPos(pose.anchorNodeId);
      if (anchorTuple) {
        rt.socketMesh.getWorldPosition(_socketWorld);
        _anchorWorld.set(anchorTuple[0], anchorTuple[1], anchorTuple[2]);
        _midWorld.addVectors(_socketWorld, _anchorWorld).multiplyScalar(0.5);
        _midWorld.y -= Math.min(2.0, _socketWorld.distanceTo(_anchorWorld) * 0.11);

        const segs = rt.stemPositions.length / 3 - 1;
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const inv = 1 - t;
          rt.stemPositions[i * 3] =
            inv * inv * _socketWorld.x + 2 * inv * t * _midWorld.x + t * t * _anchorWorld.x;
          rt.stemPositions[i * 3 + 1] =
            inv * inv * _socketWorld.y + 2 * inv * t * _midWorld.y + t * t * _anchorWorld.y;
          rt.stemPositions[i * 3 + 2] =
            inv * inv * _socketWorld.z + 2 * inv * t * _midWorld.z + t * t * _anchorWorld.z;
        }
        (rt.stemLine.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
        rt.nodeCollarDot.position.copy(_anchorWorld);
      } else {
        rt.stemLine.visible = false;
        rt.nodeCollarDot.visible = false;
      }

      // Compute exact CSS3D matrix3d + projected 2D screenRect + effectiveScale
      _worldFrontNormal.copy(_zAxis).applyQuaternion(rt.curQuat).normalize();
      _toCam.subVectors(camera.position, _worldFrontPos).normalize();
      const facingDot = _worldFrontNormal.dot(_toCam);

      const angleFade =
        facingDot <= 0.25 ? 0 : facingDot >= 0.48 ? 1 : (facingDot - 0.25) / 0.23;

      // Docked dim to 0.30 for unselected support cards (focus stays crisp)
      const selectionDim = focusedSlabId === id ? 1.0 : emp;
      const frontOpacity = o * angleFade * selectionDim;

      const s = spec.worldPerPx;
      _scaleMat.makeScale(s, s, s);
      _combinedMat.multiplyMatrices(rt.frontAnchorObj.matrixWorld, _scaleMat);
      const transform = getObjectCSSMatrix(_combinedMat);

      const effectiveScale = (s * rt.curScale * fovPx) / camDist;

      // Project the 4 corners of the slab front face for screen AABB overlap & label collision detection
      const hwWorld = (spec.pxWidth * s) / 2;
      const hhWorld = (spec.pxHeight * s) / 2;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let inFront = false;
      const corners: [number, number][] = [
        [-hwWorld, hhWorld],
        [hwWorld, hhWorld],
        [hwWorld, -hhWorld],
        [-hwWorld, -hhWorld],
      ];
      for (let c = 0; c < 4; c++) {
        _cornerLocal.set(corners[c][0], corners[c][1], spec.thickness / 2 + 0.02);
        _cornerWorld.copy(_cornerLocal).applyMatrix4(rt.group.matrixWorld).project(camera);
        if (_cornerWorld.z < 1) inFront = true;
        const sx = (_cornerWorld.x * 0.5 + 0.5) * viewportW;
        const sy = (-_cornerWorld.y * 0.5 + 0.5) * viewportH;
        if (sx < minX) minX = sx;
        if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy;
        if (sy > maxY) maxY = sy;
      }

      outSlabs[id] = {
        id,
        transform,
        frontOpacity,
        visible: frontOpacity > 0.02,
        pointerEnabled: frontOpacity > 0.25 && !isTooFar,
        facingDot,
        effectiveScale,
        screenRect: inFront && frontOpacity > 0.15 ? { minX, minY, maxX, maxY } : null,
        relativeYawDeg: THREE.MathUtils.radToDeg(goalYaw),
        relativePitchDeg: THREE.MathUtils.radToDeg(goalPitch),
      };
    }

    return {
      viewTransform,
      cameraTransform,
      slabs: outSlabs,
    };
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
    this.slabs.clear();
  }
}
