/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { navController } from './navController.ts';
import { DEPTH, RING } from './destinations.ts';

function runChecks() {
  console.log('Running navController unit checks...');

  // 1. Start at Universe (index 0)
  navController.goTo('universe', 0);
  let cur = navController.getCurrent();
  if (cur.id !== 'universe') throw new Error(`Expected universe, got ${cur.id}`);

  // 2. prevSlot from Universe lands on Iris (index 1 in RING: universe(0), iris(1))
  navController.goTo('universe', 0);
  navController.prevSlot();
  cur = navController.getCurrent();
  if (cur.id !== 'iris') throw new Error(`Expected prevSlot from universe to be iris, got ${cur.id}`);

  // 3. nextSlot from Universe lands on Strata (index 6 in RING: universe(0), ..., strata(6))
  navController.goTo('universe', 0);
  navController.nextSlot();
  cur = navController.getCurrent();
  if (cur.id !== 'strata') throw new Error(`Expected nextSlot from universe to be strata, got ${cur.id}`);

  // 4. 7 times nextSlot from universe returns to universe
  navController.goTo('universe', 0);
  for (let i = 0; i < RING.length; i++) {
    navController.nextSlot();
  }
  cur = navController.getCurrent();
  if (cur.id !== 'universe') throw new Error(`Expected 7 nextSlots to wrap back to universe, got ${cur.id}`);

  // 5. prevDepth at level 0 goes to universe overview
  navController.goTo('strata', 0);
  navController.prevDepth();
  cur = navController.getCurrent();
  if (cur.id !== 'universe' || cur.depth !== 0) {
    throw new Error(`Expected prevDepth at level 0 of strata to return to universe overview, got ${cur.id} d:${cur.depth}`);
  }

  // 6. nextDepth at the last strata level returns to strata overview
  navController.goTo('strata', 0);
  const strataLevels = DEPTH['strata'];
  for (let i = 0; i < strataLevels.length; i++) {
    navController.nextDepth();
  }
  cur = navController.getCurrent();
  if (cur.id !== 'strata' || cur.depth !== 0) {
    throw new Error(`Expected looping nextDepth at last strata level to return to strata overview, got ${cur.id} d:${cur.depth}`);
  }

  console.log('All navController unit checks passed successfully!');
}

try {
  runChecks();
} catch (e) {
  console.error('NavController unit check failed:', e);
  process.exit(1);
}
