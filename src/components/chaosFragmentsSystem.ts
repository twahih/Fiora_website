/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { REGION_META } from '../data/spatialGraph.ts';

interface SignalPointData {
  chaosPos: THREE.Vector3;
  orderPos: THREE.Vector3;
  phase: number;
  regionKey: string;
}

interface ThreadPairData {
  aIdx: number;
  bIdx: number;
  chaosOffsetA: THREE.Vector3;
  chaosOffsetB: THREE.Vector3;
}

const _pA = new THREE.Vector3();
const _pB = new THREE.Vector3();

function createSignalDiscTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.18)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pure D1-compliant spatial field (Signals, Threads, Branches, Pulses, Beacons).
 * Zero sprite cards, zero text rectangles, zero polyhedra — clean distinction between
 * atmospheric live systems and physical 3D UI panels.
 */
export class ChaosFragmentsSystem {
  public readonly mesh = new THREE.Group();
  private readonly disposables: { dispose: () => void }[] = [];

  private readonly signalCount: number;
  private readonly signals: SignalPointData[] = [];
  private readonly signalPosAttr: THREE.BufferAttribute;
  private readonly signalMat: THREE.PointsMaterial;

  private readonly threadPairs: ThreadPairData[] = [];
  private readonly threadPosAttr: THREE.BufferAttribute;
  private readonly threadMat: THREE.LineBasicMaterial;

  private readonly branchMat: THREE.LineBasicMaterial;
  private readonly branchGroup = new THREE.Group();

  private readonly pulses: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; baseScale: number; phase: number }[] = [];
  private readonly beacons: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = [];

  constructor(count: number, _maxAnisotropy: number, initialOrder: number) {
    this.mesh.name = 'fiora-d1-signal-field';
    this.signalCount = Math.max(80, Math.min(240, count));

    const regionCenters = Object.values(REGION_META);
    const paletteHex = ['#E59A38', '#0DD3BC', '#7CC7E8', '#93A7C1'];

    const posArr = new Float32Array(this.signalCount * 3);
    const colArr = new Float32Array(this.signalCount * 3);
    const cTmp = new THREE.Color();

    for (let i = 0; i < this.signalCount; i++) {
      const s1 = Math.sin(i * 19.31 + 0.7) * 43758.5453;
      const s2 = Math.sin(i * 73.19 + 2.3) * 24634.6345;
      const s3 = Math.sin(i * 41.87 + 4.9) * 19283.1415;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      // Scattered Chaos field: broad dispersed points
      const theta = r1 * Math.PI * 2;
      const phi = Math.acos(2 * r2 - 1);
      const rad = 18 + r3 * 68;
      const chaosPos = new THREE.Vector3(
        rad * Math.sin(phi) * Math.cos(theta),
        rad * Math.cos(phi) * 0.62,
        rad * Math.sin(phi) * Math.sin(theta) - 6
      );

      // Ordered system field: organized orbitals around Strata, Iris, Approach, Insights
      const reg = regionCenters[i % regionCenters.length];
      const oTheta = r1 * Math.PI * 2;
      const oPhi = Math.acos(2 * r2 - 1);
      const shellR = reg.id === 'origin' ? 9 + r3 * 9 : 11 + r3 * 12;
      const orderPos = new THREE.Vector3(
        reg.center[0] + shellR * Math.sin(oPhi) * Math.cos(oTheta),
        reg.center[1] + shellR * Math.cos(oPhi) * (reg.id === 'strata' ? 0.48 : 0.66),
        reg.center[2] + shellR * Math.sin(oPhi) * Math.sin(oTheta) - 2
      );

      this.signals.push({
        chaosPos,
        orderPos,
        phase: r1 * Math.PI * 2,
        regionKey: reg.id,
      });

      const hex =
        reg.id === 'strata'
          ? '#E59A38'
          : reg.id === 'iris'
          ? '#0DD3BC'
          : paletteHex[i % paletteHex.length];
      cTmp.set(hex);
      colArr[i * 3] = cTmp.r;
      colArr[i * 3 + 1] = cTmp.g;
      colArr[i * 3 + 2] = cTmp.b;
    }

    // 1. SIGNAL PRIMITIVE (Soft bright circular points)
    const signalTex = createSignalDiscTexture();
    this.disposables.push(signalTex);

    const signalGeo = new THREE.BufferGeometry();
    this.signalPosAttr = new THREE.BufferAttribute(posArr, 3);
    signalGeo.setAttribute('position', this.signalPosAttr);
    signalGeo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    this.disposables.push(signalGeo);

    this.signalMat = new THREE.PointsMaterial({
      size: 1.05,
      map: signalTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.disposables.push(this.signalMat);

    const signalPoints = new THREE.Points(signalGeo, this.signalMat);
    signalPoints.frustumCulled = false;
    this.mesh.add(signalPoints);

    // 2. THREAD PRIMITIVE (Thin filaments connecting ordered signals; broken & fragmented at chaos)
    const maxThreads = Math.min(96, Math.floor(this.signalCount * 0.5));
    for (let i = 0; i < maxThreads; i++) {
      const aIdx = (i * 2) % this.signalCount;
      const bIdx = (i * 2 + 1 + (i % 5)) % this.signalCount;
      const angle = i * 1.7;
      this.threadPairs.push({
        aIdx,
        bIdx,
        chaosOffsetA: new THREE.Vector3(Math.cos(angle) * 4, Math.sin(angle) * 3, 0),
        chaosOffsetB: new THREE.Vector3(-Math.cos(angle) * 4, -Math.sin(angle) * 3, 0),
      });
    }
    const threadPosArr = new Float32Array(maxThreads * 6);
    const threadColArr = new Float32Array(maxThreads * 6);
    for (let i = 0; i < maxThreads; i++) {
      const p = this.threadPairs[i];
      threadColArr[i * 6 + 0] = colArr[p.aIdx * 3 + 0];
      threadColArr[i * 6 + 1] = colArr[p.aIdx * 3 + 1];
      threadColArr[i * 6 + 2] = colArr[p.aIdx * 3 + 2];
      threadColArr[i * 6 + 3] = colArr[p.bIdx * 3 + 0];
      threadColArr[i * 6 + 4] = colArr[p.bIdx * 3 + 1];
      threadColArr[i * 6 + 5] = colArr[p.bIdx * 3 + 2];
    }
    const threadGeo = new THREE.BufferGeometry();
    this.threadPosAttr = new THREE.BufferAttribute(threadPosArr, 3);
    threadGeo.setAttribute('position', this.threadPosAttr);
    threadGeo.setAttribute('color', new THREE.BufferAttribute(threadColArr, 3));
    this.disposables.push(threadGeo);

    this.threadMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    this.disposables.push(this.threadMat);
    const threadLines = new THREE.LineSegments(threadGeo, this.threadMat);
    threadLines.frustumCulled = false;
    this.mesh.add(threadLines);

    // 3. BRANCH PRIMITIVE (Forked counterfactual scenario lines anchored inside Strata)
    this.branchMat = new THREE.LineBasicMaterial({
      color: 0xe59a38,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.disposables.push(this.branchMat);
    const strataCenter = REGION_META.strata.center;
    const branchPts: THREE.Vector3[] = [];
    for (let b = 0; b < 6; b++) {
      const stemBase = new THREE.Vector3(
        strataCenter[0] - 6 + b * 2.4,
        strataCenter[1] - 4,
        strataCenter[2] - 2
      );
      const stemMid = new THREE.Vector3(stemBase.x, stemBase.y + 4.5, stemBase.z + 1.5);
      const forkA = new THREE.Vector3(stemMid.x - 2.2, stemMid.y + 4.0, stemMid.z - 2.0);
      const forkB = new THREE.Vector3(stemMid.x + 2.4, stemMid.y + 4.8, stemMid.z + 2.2);
      branchPts.push(stemBase, stemMid, stemMid, forkA, stemMid, forkB);
    }
    const branchGeo = new THREE.BufferGeometry().setFromPoints(branchPts);
    this.disposables.push(branchGeo);
    const branchLines = new THREE.LineSegments(branchGeo, this.branchMat);
    this.branchGroup.add(branchLines);
    this.mesh.add(this.branchGroup);

    // 4. PULSE PRIMITIVE (Slow expanding activity rings in Iris & Origin)
    const pulseRingGeo = new THREE.RingGeometry(0.85, 1.0, 48);
    this.disposables.push(pulseRingGeo);
    const pulseCenters: { pos: [number, number, number]; color: number; scale: number; phase: number }[] = [
      { pos: [REGION_META.iris.center[0] - 4, -8.5, REGION_META.iris.center[2] + 3], color: 0x0dd3bc, scale: 3.4, phase: 0 },
      { pos: [REGION_META.iris.center[0] + 5, -8.5, REGION_META.iris.center[2] - 3], color: 0x0dd3bc, scale: 2.6, phase: 1.8 },
      { pos: [0, -2.5, 0], color: 0x93a7c1, scale: 4.2, phase: 0.9 },
    ];
    pulseCenters.forEach((pc) => {
      const mat = new THREE.MeshBasicMaterial({
        color: pc.color,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.disposables.push(mat);
      const pMesh = new THREE.Mesh(pulseRingGeo, mat);
      pMesh.rotation.x = -Math.PI / 2;
      pMesh.position.set(...pc.pos);
      this.mesh.add(pMesh);
      this.pulses.push({ mesh: pMesh, mat, baseScale: pc.scale, phase: pc.phase });
    });

    // 5. BEACON PRIMITIVE (Single crisp decision/alert markers)
    const beaconGeo = new THREE.SphereGeometry(0.45, 14, 14);
    this.disposables.push(beaconGeo);
    const beaconConfigs: { pos: [number, number, number]; color: number; phase: number }[] = [
      { pos: [REGION_META.strata.center[0] + 9, REGION_META.strata.center[1] + 5, REGION_META.strata.center[2] - 4], color: 0xe59a38, phase: 0.4 },
      { pos: [REGION_META.iris.center[0] - 9, REGION_META.iris.center[1] + 4, REGION_META.iris.center[2] - 4], color: 0x0dd3bc, phase: 1.7 },
      { pos: [REGION_META.contact.center[0], REGION_META.contact.center[1] + 3, REGION_META.contact.center[2]], color: 0x0dd3bc, phase: 2.9 },
    ];
    beaconConfigs.forEach((bc) => {
      const mat = new THREE.MeshBasicMaterial({
        color: bc.color,
        transparent: true,
        opacity: 0.85,
      });
      this.disposables.push(mat);
      const bMesh = new THREE.Mesh(beaconGeo, mat);
      bMesh.position.set(...bc.pos);
      this.mesh.add(bMesh);
      this.beacons.push({ mesh: bMesh, mat, phase: bc.phase });
    });

    this.update(initialOrder, 0, 'origin', false, false);
  }

  public update(
    orderFactor: number,
    elapsed: number,
    _activeRegion: string,
    inActivePhysical: boolean,
    reducedMotion: boolean
  ) {
    const chaosWeight = 1 - orderFactor;
    const posArr = this.signalPosAttr.array as Float32Array;

    for (let i = 0; i < this.signalCount; i++) {
      const sig = this.signals[i];
      _pA.lerpVectors(sig.chaosPos, sig.orderPos, orderFactor);
      if (!reducedMotion) {
        const amp = 0.18 + chaosWeight * 1.1;
        _pA.x += Math.sin(elapsed * 0.45 + sig.phase) * amp;
        _pA.y += Math.cos(elapsed * 0.36 + sig.phase * 1.2) * amp * 0.7;
      }
      posArr[i * 3] = _pA.x;
      posArr[i * 3 + 1] = _pA.y;
      posArr[i * 3 + 2] = _pA.z;
    }
    this.signalPosAttr.needsUpdate = true;
    this.signalMat.opacity = inActivePhysical ? 0.48 : 0.65 + orderFactor * 0.25;

    // Update Threads: connect adjacent ordered points cleanly; fragment apart under chaos
    const threadArr = this.threadPosAttr.array as Float32Array;
    for (let i = 0; i < this.threadPairs.length; i++) {
      const pair = this.threadPairs[i];
      const ax = posArr[pair.aIdx * 3];
      const ay = posArr[pair.aIdx * 3 + 1];
      const az = posArr[pair.aIdx * 3 + 2];
      const bx = posArr[pair.bIdx * 3];
      const by = posArr[pair.bIdx * 3 + 1];
      const bz = posArr[pair.bIdx * 3 + 2];

      _pA.set(ax, ay, az);
      _pB.set(bx, by, bz);

      // In chaos (orderFactor -> 0), detach lines slightly from targets so they look disconnected
      if (chaosWeight > 0.05) {
        _pA.addScaledVector(pair.chaosOffsetA, chaosWeight);
        _pB.lerp(_pA, chaosWeight * 0.55);
      }

      threadArr[i * 6 + 0] = _pA.x;
      threadArr[i * 6 + 1] = _pA.y;
      threadArr[i * 6 + 2] = _pA.z;
      threadArr[i * 6 + 3] = _pB.x;
      threadArr[i * 6 + 4] = _pB.y;
      threadArr[i * 6 + 5] = _pB.z;
    }
    this.threadPosAttr.needsUpdate = true;
    this.threadMat.opacity = (inActivePhysical ? 0.14 : 0.26) * (0.25 + orderFactor * 0.75);

    // Branches gently scale and reveal as structure emerges
    this.branchGroup.scale.setScalar(0.45 + orderFactor * 0.55);
    this.branchMat.opacity = (inActivePhysical ? 0.26 : 0.44) * (0.15 + orderFactor * 0.85);

    // Pulses expand rhythmically on spatial floors
    this.pulses.forEach((p) => {
      const cyc = reducedMotion ? 0.4 : (elapsed * 0.35 + p.phase) % 1;
      const s = p.baseScale * (0.45 + cyc * 1.15);
      p.mesh.scale.set(s, s, 1);
      p.mat.opacity = (1 - cyc) * (0.18 + orderFactor * 0.28);
    });

    // Beacons glow smoothly
    this.beacons.forEach((b) => {
      const pulse = reducedMotion ? 1.0 : 0.85 + Math.sin(elapsed * 2.2 + b.phase) * 0.18;
      b.mesh.scale.setScalar(pulse);
      b.mat.opacity = 0.55 + orderFactor * 0.4;
    });
  }

  public dispose() {
    this.disposables.forEach((d) => d.dispose());
  }
}
