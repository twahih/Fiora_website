/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DEPTH, RING } from './destinations.ts';

export interface NavigationState {
  id: string;
  depth: number;
  route: string;
}

type Listener = (state: NavigationState) => void;

/**
 * RING order: Universe (0) -> Iris (1) -> Insights (2) -> About (3) -> Contact (4) -> Approach (5) -> Strata (6)
 * Rotating left (prevSlot) from Universe goes to Iris (index 1).
 * Rotating right (nextSlot) from Universe goes to Strata (index 6).
 */
class NavController {
  private currentSlotIndex = 0; // Universe
  private currentDepthIndex = 0;
  private listeners: Set<Listener> = new Set();

  constructor() {}

  public getRingIndex(id: string): number {
    const idx = RING.findIndex((r) => r.id === id);
    return idx >= 0 ? idx : 0;
  }

  public nextSlot(): void {
    // Right = next destination along ring. From universe (0), right goes to Strata (6).
    // Let's define the standard ring order traversal:
    // If we step right from Universe, we want Strata (index 6). From Strata, right goes to Approach (5), etc.
    // Order: Universe(0) -> Strata(6) -> Approach(5) -> Contact(4) -> About(3) -> Insights(2) -> Iris(1) -> Universe(0)
    const rightMap: Record<string, number> = {
      universe: 6, // Strata
      strata: 5,   // Approach
      approach: 4, // Contact
      contact: 3,  // About
      about: 2,    // Insights
      insights: 1, // Iris
      iris: 0,     // Universe
    };
    const curId = RING[this.currentSlotIndex].id;
    this.currentSlotIndex = rightMap[curId] !== undefined ? rightMap[curId] : (this.currentSlotIndex + 1) % RING.length;
    this.currentDepthIndex = 0;
    this.notify();
  }

  public prevSlot(): void {
    // Left = previous destination along ring. From universe (0), left goes to Iris (1).
    const leftMap: Record<string, number> = {
      universe: 1, // Iris
      iris: 2,     // Insights
      insights: 3, // About
      about: 4,    // Contact
      contact: 5,  // Approach
      approach: 6, // Strata
      strata: 0,   // Universe
    };
    const curId = RING[this.currentSlotIndex].id;
    this.currentSlotIndex = leftMap[curId] !== undefined ? leftMap[curId] : (this.currentSlotIndex - 1 + RING.length) % RING.length;
    this.currentDepthIndex = 0;
    this.notify();
  }

  public nextDepth(): void {
    const ringItem = RING[this.currentSlotIndex];
    const levels = DEPTH[ringItem.id] || [];
    if (levels.length <= 1) return;

    if (this.currentDepthIndex < levels.length - 1) {
      this.currentDepthIndex++;
    } else {
      this.currentDepthIndex = 0;
    }
    this.notify();
  }

  public prevDepth(): void {
    const ringItem = RING[this.currentSlotIndex];
    if (this.currentDepthIndex > 0) {
      this.currentDepthIndex--;
    } else if (ringItem.id !== 'universe') {
      this.currentSlotIndex = 0; // universe
      this.currentDepthIndex = 0;
    }
    this.notify();
  }

  public goTo(id: string, depth = 0): void {
    const slotIdx = this.getRingIndex(id);
    const levels = DEPTH[id] || [];
    const safeDepth = Math.max(0, Math.min(levels.length - 1, depth));

    this.currentSlotIndex = slotIdx;
    this.currentDepthIndex = safeDepth;
    this.notify();
  }

  public getCurrent(): NavigationState {
    const ringItem = RING[this.currentSlotIndex];
    const levels = DEPTH[ringItem.id] || [];
    const depthItem = levels[this.currentDepthIndex] || levels[0];

    return {
      id: ringItem.id,
      depth: this.currentDepthIndex,
      route: depthItem ? depthItem.route : ringItem.route,
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getCurrent());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const state = this.getCurrent();
    for (const l of this.listeners) {
      l(state);
    }
  }
}

export const navController = new NavController();

export function nextSlot(): void {
  navController.nextSlot();
}

export function prevSlot(): void {
  navController.prevSlot();
}

export function nextDepth(): void {
  navController.nextDepth();
}

export function prevDepth(): void {
  navController.prevDepth();
}

export function goTo(id: string, depth = 0): void {
  navController.goTo(id, depth);
}

export function getCurrent(): NavigationState {
  return navController.getCurrent();
}

export function subscribe(listener: Listener): () => void {
  return navController.subscribe(listener);
}
