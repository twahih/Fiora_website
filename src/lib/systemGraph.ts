/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ASK_SYSTEM_NODES } from '../data/fioraContent.ts';

/**
 * Compute symmetric BFS hop distance from a starting node so ripple waves propagate sequentially.
 */
export function computeHopMap(startId: string): Map<string, number> {
  const map = new Map<string, number>();
  map.set(startId, 0);
  const queue: string[] = [startId];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const dist = map.get(cur)!;
    const node = ASK_SYSTEM_NODES.find((n) => n.id === cur);
    if (!node) continue;
    for (const nextId of node.connectedTo) {
      if (!map.has(nextId)) {
        map.set(nextId, dist + 1);
        queue.push(nextId);
      }
    }
    for (const other of ASK_SYSTEM_NODES) {
      if (other.connectedTo.includes(cur) && !map.has(other.id)) {
        map.set(other.id, dist + 1);
        queue.push(other.id);
      }
    }
  }
  return map;
}

export function countAffectedNodes(selectedNodeId: string, leverValue: number): number {
  if (leverValue < 55) return 0;
  const maxHop = leverValue >= 80 ? 2 : 1;
  const hops = computeHopMap(selectedNodeId);
  let count = 0;
  hops.forEach((d) => {
    if (d <= maxHop) count += 1;
  });
  return count;
}
