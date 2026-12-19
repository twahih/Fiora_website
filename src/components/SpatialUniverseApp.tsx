/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Columns2,
  Compass,
  Crosshair,
  List,
  Map as MapIcon,
  Menu,
  PlayCircle,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  GUIDED_TOUR_STEPS,
  INSIGHT_ARTICLES,
  PRODUCTS,
} from '../data/fioraContent.ts';
import { ANALYTICAL_JOURNEYS, JourneyId } from '../data/analyticalJourneys.ts';
import {
  REGION_META,
  SpatialNode,
  getBreadcrumbPath,
  getNodeById,
  nodeToHash,
  parseSpatialHash,
  routeToNodeId,
  searchSpatialNodes,
} from '../data/spatialGraph.ts';
import {
  ContactPrefill,
  Product,
  ProductId,
  ProductPerspective,
  RouteId,
} from '../types/index.ts';
import { SpatialUniverseCanvas } from './SpatialUniverseCanvas.tsx';
import { SpatialMinimap } from './SpatialMinimap.tsx';
import { PageSide, SpatialPage, SpatialPageState } from './SpatialPage.tsx';
import { SpatialAccessibleIndex } from './SpatialAccessibleIndex.tsx';
import {
  PhysicalSheetOverlay,
  PhysicalSheetOverlayRefs,
  applySlabProjectionToDom,
} from './PhysicalSheetOverlay.tsx';
import { SlabCameraProjectionPayload } from './physicalSlabSystem.ts';
import {
  ALL_PHYSICAL_SLAB_IDS,
  PhysicalSlabId,
  SlabSceneState,
  getParentDestinationId,
  isDestinationHubNode,
  resolvePhysicalMode,
  supportsPhysicalPages,
} from '../data/physicalPages.ts';
import { ApproachPage } from './ApproachPage.tsx';
import { ProductDetailPage } from './ProductDetailPage.tsx';
import { InsightsPage } from './InsightsPage.tsx';
import { AboutPage } from './AboutPage.tsx';
import { ContactPage } from './ContactPage.tsx';
import { VideoPlayerModal } from './VideoPlayerModal.tsx';
import { DimensionMode, DimensionVisual } from './DimensionLabVisuals.tsx';
import { HonestyTag } from './HonestyTag.tsx';
import { GuidedTourOverlay } from './GuidedTourOverlay.tsx';
import { ReadingView } from './ReadingView.tsx';
import { trackEvent } from '../lib/analytics.ts';

const PRIMARY_NAV: { id: RouteId; nodeId: string; label: string }[] = [
  { id: 'approach', nodeId: 'approach', label: 'Approach' },
  { id: 'strata', nodeId: 'strata', label: 'Strata' },
  { id: 'iris', nodeId: 'iris', label: 'Iris' },
  { id: 'insights', nodeId: 'insights', label: 'Insights' },
  { id: 'about', nodeId: 'about', label: 'About' },
];

const READING_STORAGE_KEY = 'fiora_reading_view';

function detectWebglAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function detectPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function computePageSide(node: SpatialNode): PageSide {
  if (node.region === 'iris' || node.region === 'contact' || node.position[0] >= 18) return 'left';
  return 'right';
}

function orderCaptionFor(pct: number): string {
  if (pct <= 30) {
    return 'Reports, dashboards, cameras, spreadsheets, each telling part of the story.';
  }
  if (pct <= 70) {
    return 'Signals start to connect.';
  }
  return 'One system you can observe, explore and decide on.';
}

export const SpatialUniverseApp: React.FC = () => {
  const initialHash = useMemo(() => parseSpatialHash(), []);
  const initialNode = getNodeById(initialHash.nodeId) || getNodeById('fiora')!;
  const prefersReducedMotion = useMemo(() => detectPrefersReducedMotion(), []);

  // Reading view & WebGL fallback state
  const [webglFallbackReason, setWebglFallbackReason] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    if (!detectWebglAvailable()) {
      return 'Interactive 3D view is unavailable in this browser environment.';
    }
    return null;
  });

  const [readingView, setReadingView] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('reading') === '1') return true;
    if (params.get('reading') === '0') return false;
    if (!detectWebglAvailable()) return true;
    try {
      return window.localStorage.getItem(READING_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  // Defer mounting heavy WebGL until Hero HTML & Navigation paint first (F1)
  const [canvasReady, setCanvasReady] = useState<boolean>(false);
  useEffect(() => {
    if (readingView) return;
    let rafId = 0;
    let timerId = 0;
    rafId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(() => setCanvasReady(true), 16);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [readingView]);

  // Single source of truth for spatial navigation
  const [selectedNodeId, setSelectedNodeId] = useState<string>(initialNode.id);
  const [focusedNodeId, setFocusedNodeId] = useState<string>(initialNode.id);
  const [flySeq, setFlySeq] = useState<number>(0);
  const [recenterSeq, setRecenterSeq] = useState<number>(0);
  const [historyStack, setHistoryStack] = useState<string[]>([initialNode.id]);

  // Unified Spatial Page state (null = open Home/universe view; otherwise contextual | expanded | focus)
  const [pageState, setPageState] = useState<SpatialPageState | null>(() => {
    if (initialNode.id === 'fiora') return null;
    if (initialHash.initialViewState) return initialHash.initialViewState;
    return initialHash.autoExpand ? 'expanded' : 'contextual';
  });
  const [stageByJourney, setStageByJourney] = useState<Record<JourneyId, number>>({
    fiora: 0,
    strata: 0,
    iris: 0,
  });

  // Chaos -> Order slider (A4: defaults to 0 on first visit with skippable auto-sweep)
  const [orderFactor, setOrderFactor] = useState<number>(0);
  const [showSliderHint, setShowSliderHint] = useState<boolean>(() => !prefersReducedMotion);
  const userInteractedOrderRef = useRef<boolean>(false);

  // 5-Step Guided Tour state (A3)
  const [tourStepIndex, setTourStepIndex] = useState<number | null>(null);

  // Focus = Face hover / keyboard focus tracking (B2.2)
  const [hoveredSlabId, setHoveredSlabId] = useState<PhysicalSlabId | null>(null);
  const [keyboardFocusedSlabId, setKeyboardFocusedSlabId] = useState<PhysicalSlabId | null>(null);
  const focusedSlabId = keyboardFocusedSlabId ?? hoveredSlabId;

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [supportsPhysicalSlabs, setSupportsPhysicalSlabs] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? supportsPhysicalPages(window.innerWidth, window.innerHeight)
      : true
  );
  const [minimapOpen, setMinimapOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [indexOpen, setIndexOpen] = useState<boolean>(false);

  const [productPerspective, setProductPerspective] = useState<ProductPerspective>(
    initialHash.perspective || 'business'
  );
  const [dimLabMode, setDimLabMode] = useState<DimensionMode>('strata');
  const [contactPrefill, setContactPrefill] = useState<ContactPrefill | undefined>(undefined);
  const [activeVideoProduct, setActiveVideoProduct] = useState<Product | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState<boolean>(false);

  const [cameraTarget, setCameraTarget] = useState<[number, number, number]>([0, 0, 0]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Direct-DOM refs for SVG tether (mobile/2D fallback)
  const pageElRef = useRef<HTMLElement | null>(null);
  const tetherPathRef = useRef<SVGPathElement | null>(null);
  const tetherNodeDotRef = useRef<SVGCircleElement | null>(null);
  const tetherEdgeDotRef = useRef<SVGCircleElement | null>(null);
  const tetherGroupRef = useRef<SVGGElement | null>(null);

  // Direct-DOM refs for CSS3D physical slab overlays
  const slabViewRef = useRef<HTMLDivElement | null>(null);
  const slabCamRef = useRef<HTMLDivElement | null>(null);
  const slabOverlayRefs = useMemo<PhysicalSheetOverlayRefs>(() => {
    const slabRefs = {} as Record<PhysicalSlabId, React.RefObject<HTMLElement | null>>;
    ALL_PHYSICAL_SLAB_IDS.forEach((id) => {
      slabRefs[id] = React.createRef<HTMLElement | null>();
    });
    return {
      viewRef: slabViewRef,
      cameraRef: slabCamRef,
      slabRefs,
    };
  }, []);

  // Continuous 16-second ambient loop (Phase 1: 0-4s Fragmented, Phase 2: 4-9s Connecting, Phase 3: 9-13s One living picture, Phase 4: 13-16s Dissolve)
  const [ambientPaused, setAmbientPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('fiora_ambient_paused') === '1';
    } catch {
      return false;
    }
  });
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState<number>(0);
  const ambientClockRef = useRef<number>(0);

  const toggleAmbientPause = useCallback(() => {
    setAmbientPaused((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('fiora_ambient_paused', next ? '1' : '0');
      } catch {
        // ignore storage error
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (readingView || prefersReducedMotion) return;
    let lastTs = performance.now();
    let frameId = 0;

    const loopTick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      if (!ambientPaused && document.visibilityState === 'visible') {
        ambientClockRef.current = (ambientClockRef.current + dt) % 16;
        const t = ambientClockRef.current;

        let calcOrder = 0;
        let phase = 0;
        if (t < 4) {
          calcOrder = 0;
          phase = 0;
        } else if (t < 9) {
          const p = (t - 4) / 5;
          calcOrder = p * p * (3 - 2 * p);
          phase = 1;
        } else if (t < 13) {
          calcOrder = 1;
          phase = 2;
        } else {
          const p = (t - 13) / 3;
          calcOrder = 1 - p * p * (3 - 2 * p);
          phase = 3;
        }

        setOrderFactor(calcOrder);
        setCurrentPhaseIndex(phase);
      }

      frameId = requestAnimationFrame(loopTick);
    };

    frameId = requestAnimationFrame(loopTick);
    return () => cancelAnimationFrame(frameId);
  }, [ambientPaused, prefersReducedMotion, readingView]);

  const handleManualOrderChange = useCallback((nextVal: number) => {
    userInteractedOrderRef.current = true;
    setShowSliderHint(false);
    setOrderFactor(Math.max(0, Math.min(1, nextVal)));
  }, []);

  const toggleReadingView = useCallback((nextValue?: boolean, reason?: string | null) => {
    setReadingView((prev) => {
      const next = nextValue !== undefined ? nextValue : !prev;
      try {
        window.localStorage.setItem(READING_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Storage blocked
      }
      const url = new URL(window.location.href);
      if (next) {
        url.searchParams.set('reading', '1');
      } else {
        url.searchParams.delete('reading');
      }
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      if (reason !== undefined) setWebglFallbackReason(reason);
      else if (!next) setWebglFallbackReason(null);
      return next;
    });
  }, []);

  const handleWebglUnavailable = useCallback((reason: string) => {
    setWebglFallbackReason(reason);
    setReadingView(true);
  }, []);

  const selectedNode = getNodeById(selectedNodeId) || getNodeById('fiora')!;
  const breadcrumbs = useMemo(() => getBreadcrumbPath(selectedNodeId), [selectedNodeId]);
  const searchResults = useMemo(() => searchSpatialNodes(searchQuery), [searchQuery]);
  const pageSide = useMemo(() => computePageSide(selectedNode), [selectedNode]);

  const activeRegionNavId: RouteId =
    selectedNode.region === 'origin' ? 'home' : (selectedNode.region as RouteId);

  useEffect(() => {
    const syncViewport = () => {
      setIsDesktop(window.innerWidth >= 768);
      setSupportsPhysicalSlabs(supportsPhysicalPages(window.innerWidth, window.innerHeight));
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  const tourActive = tourStepIndex !== null;
  const activeTourStep = tourStepIndex !== null ? GUIDED_TOUR_STEPS[tourStepIndex] : null;
  const cameraOverride = activeTourStep
    ? { pos: activeTourStep.cameraPos, target: activeTourStep.cameraTarget }
    : null;

  const resolvedMode = resolvePhysicalMode(selectedNode.id);
  const isPhysicalHomeActive =
    !tourActive && supportsPhysicalSlabs && selectedNode.id === 'fiora' && !pageState;
  const isPhysicalDestinationActive =
    !tourActive &&
    supportsPhysicalSlabs &&
    pageState === 'contextual' &&
    resolvedMode !== null &&
    resolvedMode !== 'home';
  const isAnyPhysicalActive = isPhysicalHomeActive || isPhysicalDestinationActive;

  const slabSceneState = useMemo<SlabSceneState>(() => {
    if (tourActive) {
      return { mode: 'none', focusedNodeId: activeTourStep?.focusNodeId || 'fiora' };
    }
    if (isPhysicalHomeActive) {
      return { mode: 'home', focusedNodeId: 'fiora' };
    }
    if (isPhysicalDestinationActive && resolvedMode) {
      return {
        mode: resolvedMode,
        focusedNodeId: selectedNode.id,
        journeyAnchorNodeId: focusedNodeId !== selectedNode.id ? focusedNodeId : undefined,
      };
    }
    return { mode: 'none', focusedNodeId: selectedNode.id };
  }, [
    activeTourStep?.focusNodeId,
    focusedNodeId,
    isPhysicalDestinationActive,
    isPhysicalHomeActive,
    resolvedMode,
    selectedNode.id,
    tourActive,
  ]);

  const handleSlabFrame = useCallback(
    (payload: SlabCameraProjectionPayload | null) => {
      applySlabProjectionToDom(slabOverlayRefs, payload);
    },
    [slabOverlayRefs]
  );

  // Live direct-DOM tether updater for 2D SpatialPage fallback
  const tetherMetaRef = useRef({
    show: false,
    pageSide: 'right' as PageSide,
    isDesktop: true,
  });
  tetherMetaRef.current = {
    show: Boolean(
      pageState &&
        pageState !== 'focus' &&
        selectedNode.id !== 'fiora' &&
        isDesktop &&
        !isAnyPhysicalActive &&
        !tourActive
    ),
    pageSide,
    isDesktop,
  };

  const handleAnchorFrame = useCallback(
    (anchor: { x: number; y: number; visible: boolean; accentHex: string }) => {
      const grp = tetherGroupRef.current;
      const path = tetherPathRef.current;
      const nodeDot = tetherNodeDotRef.current;
      const edgeDot = tetherEdgeDotRef.current;
      const pageEl = pageElRef.current;
      if (!grp || !path || !nodeDot || !edgeDot) return;

      const meta = tetherMetaRef.current;
      if (!meta.show || !anchor.visible || !pageEl) {
        grp.style.opacity = '0';
        return;
      }

      const rect = pageEl.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) {
        grp.style.opacity = '0';
        return;
      }

      const edgeX = meta.pageSide === 'right' ? rect.left : rect.right;
      const edgeY = Math.max(rect.top + 38, Math.min(rect.bottom - 38, anchor.y));
      const dist = Math.hypot(edgeX - anchor.x, edgeY - anchor.y);

      const behindPage =
        meta.pageSide === 'right'
          ? anchor.x > rect.left - 8
          : anchor.x < rect.right + 8;
      if (behindPage || dist < 14) {
        grp.style.opacity = '0';
        return;
      }

      const cpOffset = Math.min(110, Math.abs(edgeX - anchor.x) * 0.48);
      const cp1x = meta.pageSide === 'right' ? anchor.x + cpOffset : anchor.x - cpOffset;
      const cp2x = meta.pageSide === 'right' ? edgeX - cpOffset : edgeX + cpOffset;
      const d = `M ${anchor.x.toFixed(1)} ${anchor.y.toFixed(1)} C ${cp1x.toFixed(1)} ${anchor.y.toFixed(1)}, ${cp2x.toFixed(1)} ${edgeY.toFixed(1)}, ${edgeX.toFixed(1)} ${edgeY.toFixed(1)}`;

      path.setAttribute('d', d);
      path.setAttribute('stroke', anchor.accentHex);
      nodeDot.setAttribute('cx', anchor.x.toFixed(1));
      nodeDot.setAttribute('cy', anchor.y.toFixed(1));
      nodeDot.setAttribute('stroke', anchor.accentHex);
      edgeDot.setAttribute('cx', edgeX.toFixed(1));
      edgeDot.setAttribute('cy', edgeY.toFixed(1));
      edgeDot.setAttribute('fill', anchor.accentHex);
      grp.style.opacity = '0.78';
    },
    []
  );

  const highlightedPath = useMemo(() => {
    if (!pageState || pageState === 'focus') return [];
    if (selectedNode.id === 'strata' || selectedNode.id === 'iris') {
      const journey = ANALYTICAL_JOURNEYS[selectedNode.id];
      const idx = stageByJourney[selectedNode.id] || 0;
      return journey.stages[idx]?.pathNodeIds || [];
    }
    return [];
  }, [pageState, selectedNode.id, stageByJourney]);

  const viewportOffsetRatio = useMemo(() => {
    if (
      !isDesktop ||
      !pageState ||
      pageState === 'focus' ||
      selectedNode.id === 'fiora' ||
      isAnyPhysicalActive ||
      tourActive
    ) {
      return 0;
    }
    const magnitude = pageState === 'expanded' ? 0.23 : 0.145;
    return pageSide === 'right' ? magnitude : -magnitude;
  }, [isAnyPhysicalActive, isDesktop, pageSide, pageState, selectedNode.id, tourActive]);

  const navigateToNode = useCallback(
    (
      nodeId: string,
      opts?: {
        openState?: SpatialPageState | null;
        perspective?: ProductPerspective;
        prefill?: ContactPrefill;
        pushHistory?: boolean;
      }
    ) => {
      const target = getNodeById(nodeId) || getNodeById('fiora')!;
      const nextState: SpatialPageState | null =
        opts?.openState !== undefined
          ? opts.openState
          : target.id === 'fiora'
          ? null
          : 'contextual';

      setTourStepIndex(null);
      setHoveredSlabId(null);
      setKeyboardFocusedSlabId(null);
      setSelectedNodeId(target.id);
      setFocusedNodeId(target.id);
      setFlySeq((s) => s + 1);
      setPageState(nextState);
      setMobileMenuOpen(false);

      if (opts?.perspective) setProductPerspective(opts.perspective);
      if (opts?.prefill) setContactPrefill(opts.prefill);
      if (target.id === 'strata' || target.id === 'iris') {
        setDimLabMode(target.id);
      }

      const effectivePerspective =
        opts?.perspective ??
        (target.id === 'strata' || target.id === 'iris' ? productPerspective : undefined);

      if (opts?.pushHistory !== false) {
        setHistoryStack((prev) =>
          prev[prev.length - 1] === target.id ? prev : [...prev.slice(-15), target.id]
        );
        const hash = nodeToHash(target.id, effectivePerspective, nextState);
        if (window.location.hash !== hash) {
          window.history.pushState({ nodeId: target.id, pageState: nextState }, '', hash);
        }
      }

      trackEvent('doorway_clicked', {
        product: target.productId || 'origin',
        source: 'spatial_pages',
        nodeId: target.id,
      });
    },
    [productPerspective]
  );

  const handleStartTour = useCallback(() => {
    userInteractedOrderRef.current = true;
    setShowSliderHint(false);
    setOrderFactor(1);
    setSelectedNodeId('fiora');
    setFocusedNodeId('fiora');
    setPageState(null);
    setTourStepIndex(0);
  }, []);

  const updatePageState = useCallback(
    (next: SpatialPageState | null) => {
      if (next === null) {
        navigateToNode('fiora', { openState: null });
        return;
      }
      setPageState(next);
      const p =
        selectedNodeId === 'strata' || selectedNodeId === 'iris'
          ? productPerspective
          : undefined;
      const hash = nodeToHash(selectedNodeId, p, next);
      window.history.replaceState({ nodeId: selectedNodeId, pageState: next }, '', hash);
    },
    [navigateToNode, productPerspective, selectedNodeId]
  );

  const handleChangePerspective = useCallback(
    (next: ProductPerspective) => {
      setProductPerspective(next);
      if (selectedNodeId === 'strata' || selectedNodeId === 'iris') {
        const hash = nodeToHash(selectedNodeId, next, pageState);
        window.history.replaceState({ nodeId: selectedNodeId, pageState }, '', hash);
      }
    },
    [pageState, selectedNodeId]
  );

  const handleLegacyNavigate = useCallback(
    (
      route: RouteId,
      opts?: { perspective?: ProductPerspective; prefill?: ContactPrefill }
    ) => {
      const nid = routeToNodeId(route);
      navigateToNode(nid, {
        openState: route === 'home' ? null : 'expanded',
        perspective: opts?.perspective,
        prefill: opts?.prefill,
      });
    },
    [navigateToNode]
  );

  const handleSelectStage = useCallback((journeyId: JourneyId, idx: number) => {
    const journey = ANALYTICAL_JOURNEYS[journeyId];
    const safeIdx = Math.max(0, Math.min(journey.stages.length - 1, idx));
    const stage = journey.stages[safeIdx];
    setStageByJourney((prev) => ({ ...prev, [journeyId]: safeIdx }));
    setFocusedNodeId(stage.focusNodeId);
    setFlySeq((s) => s + 1);
  }, []);

  const handleSelectNodeIn3D = useCallback(
    (nodeId: string) => {
      if (nodeId === 'fiora') {
        navigateToNode('fiora', { openState: null });
        return;
      }
      navigateToNode(nodeId, { openState: 'contextual' });
    },
    [navigateToNode]
  );

  const handleEnterNodeIn3D = useCallback(
    (nodeId: string) => {
      if (nodeId === 'fiora') {
        navigateToNode('fiora', { openState: null });
        return;
      }
      navigateToNode(nodeId, { openState: 'expanded' });
    },
    [navigateToNode]
  );

  const handleGoBack = useCallback(() => {
    if (tourStepIndex !== null) {
      setTourStepIndex(null);
      return;
    }
    if (pageState === 'focus') {
      updatePageState('expanded');
      return;
    }
    if (historyStack.length > 1) {
      const nextStack = historyStack.slice(0, -1);
      const prevId = nextStack[nextStack.length - 1];
      setHistoryStack(nextStack);
      const nextHash = nodeToHash(
        prevId,
        prevId === 'strata' || prevId === 'iris' ? productPerspective : undefined
      );
      window.history.replaceState(
        { nodeId: prevId, pageState: prevId === 'fiora' ? null : 'contextual' },
        '',
        nextHash
      );
      navigateToNode(prevId, {
        openState: prevId === 'fiora' ? null : 'contextual',
        pushHistory: false,
      });
    } else {
      navigateToNode('fiora', { openState: null });
    }
  }, [historyStack, navigateToNode, pageState, productPerspective, tourStepIndex, updatePageState]);

  const handleWatchVideo = useCallback((productId: ProductId) => {
    const p = PRODUCTS.find((item) => item.id === productId);
    if (p) {
      setActiveVideoProduct(p);
      setVideoModalOpen(true);
    }
  }, []);

  const handleCameraMove = useCallback(
    (_pos: [number, number, number], target: [number, number, number]) => {
      setCameraTarget(target);
    },
    []
  );

  useEffect(() => {
    document.title =
      selectedNode.id === 'fiora'
        ? 'FIORA — Analytics, reimagined.'
        : `${selectedNode.label} · FIORA`;
  }, [selectedNode]);

  useEffect(() => {
    const onPopState = (ev: Event) => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('reading') === '1') {
        setReadingView(true);
      } else if (params.get('reading') === '0') {
        setReadingView(false);
      }
      const parsed = parseSpatialHash();
      const target = getNodeById(parsed.nodeId) || getNodeById('fiora')!;
      setSelectedNodeId(target.id);
      setFocusedNodeId(target.id);
      setFlySeq((s) => s + 1);
      if (parsed.perspective) setProductPerspective(parsed.perspective);
      const stateFromHist = (ev as PopStateEvent).state?.pageState as
        | SpatialPageState
        | null
        | undefined;
      if (target.id === 'fiora') {
        setPageState(null);
      } else if (parsed.initialViewState) {
        setPageState(parsed.initialViewState);
      } else if (stateFromHist !== undefined) {
        setPageState(stateFromHist);
      } else {
        setPageState(parsed.autoExpand ? 'expanded' : 'contextual');
      }
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      if (e.key === 'Escape') {
        if (videoModalOpen) {
          setVideoModalOpen(false);
        } else if (searchOpen) {
          setSearchOpen(false);
        } else if (indexOpen) {
          setIndexOpen(false);
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        } else if (tourStepIndex !== null) {
          setTourStepIndex(null);
        } else if (pageState === 'focus') {
          updatePageState('expanded');
        } else if (pageState === 'expanded') {
          updatePageState('contextual');
        } else if (pageState === 'contextual') {
          updatePageState(null);
        }
        return;
      }

      if (typing) return;

      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        toggleReadingView();
      } else if (e.key === '0') {
        navigateToNode('fiora', { openState: null });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    indexOpen,
    mobileMenuOpen,
    navigateToNode,
    pageState,
    searchOpen,
    toggleReadingView,
    tourStepIndex,
    updatePageState,
    videoModalOpen,
  ]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const activeArticle = selectedNode.articleId
    ? INSIGHT_ARTICLES.find((a) => a.id === selectedNode.articleId)
    : undefined;

  const isHome = selectedNode.id === 'fiora' && !pageState;
  const orderPct = Math.round(orderFactor * 100);
  const liveOrderCaption = orderCaptionFor(orderPct);

  // =========================================================================
  // NORMAL SCROLLABLE READING VIEW (WebGL completely unmounted -> zero fixed overlay leaks)
  // =========================================================================
  if (readingView) {
    return (
      <>
        <ReadingView
          fallbackReason={webglFallbackReason}
          onExitReadingView={() => toggleReadingView(false, null)}
          onRetry3D={() => {
            if (detectWebglAvailable()) {
              toggleReadingView(false, null);
            } else {
              setWebglFallbackReason(
                'WebGL hardware or software context is currently disabled in your browser.'
              );
            }
          }}
          onWatchVideo={(pid) => handleWatchVideo(pid)}
          initialPrefill={contactPrefill}
        />
        <VideoPlayerModal
          product={activeVideoProduct}
          isOpen={videoModalOpen}
          onClose={() => setVideoModalOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#070D17] text-[#EEF3F8] font-sans overflow-hidden">
      {/* 1. PERSISTENT 3D WEBGL SPATIAL UNIVERSE (Mounted right after initial Hero/Nav paint) */}
      <div className="absolute inset-0 z-0">
        {canvasReady && (
          <SpatialUniverseCanvas
            selectedNodeId={selectedNodeId}
            focusedNodeId={focusedNodeId}
            flySeq={flySeq}
            recenterSeq={recenterSeq}
            orderFactor={orderFactor}
            viewportOffsetRatio={viewportOffsetRatio}
            highlightedPath={highlightedPath}
            focusedSlabId={focusedSlabId}
            cameraOverride={cameraOverride}
            simplifiedMobile={!supportsPhysicalSlabs}
            slabSceneState={slabSceneState}
            onSlabFrame={handleSlabFrame}
            onUserControl={() => {
              userInteractedOrderRef.current = true;
              setShowSliderHint(false);
            }}
            onWebglUnavailable={handleWebglUnavailable}
            paused={pageState === 'focus'}
            onAnchorFrame={handleAnchorFrame}
            onSelectNode={handleSelectNodeIn3D}
            onEnterNode={handleEnterNodeIn3D}
            onCameraMove={handleCameraMove}
          />
        )}
      </div>

      {/* 1b. PERSPECTIVE-SYNCHRONISED REAL HTML FLOATING PANELS */}
      <PhysicalSheetOverlay
        mode={slabSceneState.mode}
        focusedNodeId={slabSceneState.focusedNodeId}
        perspective={productPerspective}
        contactPrefill={contactPrefill}
        refs={slabOverlayRefs}
        onNavigateNode={navigateToNode}
        onStartTour={handleStartTour}
        onSlabHoverChange={setHoveredSlabId}
        onSlabFocusChange={setKeyboardFocusedSlabId}
        onChangePerspective={handleChangePerspective}
        onWatchVideo={handleWatchVideo}
        onExpandPage={() => updatePageState('expanded')}
        onFocusPage={() => updatePageState('focus')}
        onCloseToHome={() => navigateToNode('fiora', { openState: null })}
      />

      {/* 2. FINE LIVE SVG TETHER FOR MOBILE/FALLBACK 2D PANEL */}
      <svg
        aria-hidden="true"
        className="fixed inset-0 z-10 w-full h-full pointer-events-none"
      >
        <g ref={tetherGroupRef} style={{ opacity: 0, transition: 'opacity 180ms ease' }}>
          <path
            ref={tetherPathRef}
            fill="none"
            stroke="#EEF3F8"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            strokeOpacity="0.85"
          />
          <circle
            ref={tetherNodeDotRef}
            r="6"
            fill="rgba(7, 13, 23, 0.7)"
            stroke="#EEF3F8"
            strokeWidth="1.5"
          />
          <circle ref={tetherEdgeDotRef} r="3.2" fill="#EEF3F8" />
        </g>
      </svg>

      {/* 3. FAMILIAR, RESTRAINED PERSISTENT TOP WEBSITE NAVIGATION */}
      <header
        className="fixed top-0 inset-x-0 z-30 h-14 px-4 sm:px-7 flex items-center justify-between gap-6 border-b border-[#EEF3F8]/10"
        style={{ backgroundColor: 'rgba(7, 13, 23, 0.92)' }}
      >
        <button
          type="button"
          onClick={() => navigateToNode('fiora', { openState: null })}
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] rounded py-1"
          aria-label="FIORA Home"
        >
          <img
            src={BRAND_ASSETS.wordmarkWhite}
            alt="FIORA"
            referrerPolicy="no-referrer"
            className="h-5 w-auto object-contain"
          />
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm"
        >
          {PRIMARY_NAV.map((item) => {
            const isActive = activeRegionNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => navigateToNode(item.nodeId, { openState: 'contextual' })}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] rounded ${
                  isActive
                    ? 'text-[#EEF3F8] font-semibold'
                    : 'text-[#A6B9D1] hover:text-[#EEF3F8] font-medium'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-[17px] h-[2px] rounded-full"
                    style={{
                      backgroundColor:
                        item.id === 'strata'
                          ? '#E59A38'
                          : item.id === 'iris'
                          ? '#0DD3BC'
                          : '#EEF3F8',
                    }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search destinations"
            title="Search destinations (/)"
            className="p-2 rounded-lg text-[#A6B9D1] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Single filled CTA button in Top Nav (C1) */}
          <button
            type="button"
            onClick={() => navigateToNode('contact', { openState: 'contextual' })}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
              activeRegionNavId === 'contact'
                ? 'bg-[#0DD3BC] text-[#06181A]'
                : 'bg-[#EEF3F8] text-[#0A121F] hover:bg-white'
            }`}
          >
            Contact
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-[#EEF3F8] hover:bg-white/8 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* PERSISTENT ORIENTATION TRAIL (Active outside Home Overview) */}
      {!isHome && pageState !== 'focus' && (() => {
        const parentId = getParentDestinationId(selectedNode.id);
        const parentNode = getNodeById(parentId);
        const atChildDetail = !isDestinationHubNode(selectedNode.id);
        const parentColor = parentNode?.accentHex || '#EEF3F8';
        return (
          <nav
            aria-label="Current spatial location"
            className="fixed top-14 inset-x-0 z-20 h-9 px-4 sm:px-7 border-b border-[#EEF3F8]/8 flex items-center justify-between gap-4 text-xs"
            style={{ backgroundColor: 'rgba(7, 13, 23, 0.84)' }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => navigateToNode('fiora', { openState: null })}
                className="text-[#A6B9D1] hover:text-[#EEF3F8] transition-colors whitespace-nowrap"
              >
                Universe
              </button>
              <span className="text-[#566982]" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => navigateToNode(parentId, { openState: 'contextual' })}
                className="font-medium hover:opacity-85 transition-opacity whitespace-nowrap"
                style={{ color: parentColor }}
              >
                {parentNode?.shortLabel || parentNode?.label || REGION_META[selectedNode.region].label}
              </button>
              {atChildDetail && (
                <>
                  <span className="text-[#566982]" aria-hidden="true">/</span>
                  <span className="text-[#EEF3F8] font-medium truncate">
                    {selectedNode.shortLabel || selectedNode.label}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {atChildDetail && (
                <button
                  type="button"
                  onClick={() => navigateToNode(parentId, { openState: 'contextual' })}
                  className="inline-flex items-center gap-1 text-[11px] font-medium hover:opacity-85 transition-opacity whitespace-nowrap"
                  style={{ color: parentColor }}
                >
                  <ArrowLeft className="w-3 h-3" />
                  Back to {parentNode?.shortLabel || parentNode?.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateToNode('fiora', { openState: null })}
                className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#A6B9D1] hover:text-[#EEF3F8] transition-colors whitespace-nowrap"
              >
                <Compass className="w-3 h-3" />
                Universe overview
              </button>
            </div>
          </nav>
        );
      })()}

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed top-14 inset-x-0 z-40 border-b border-[#EEF3F8]/14 p-4 space-y-1 shadow-2xl"
          style={{ backgroundColor: 'rgba(7, 13, 23, 0.97)' }}
        >
          <button
            type="button"
            onClick={() => navigateToNode('fiora', { openState: null })}
            className={`w-full text-left px-3 py-3 rounded-lg text-sm min-h-[44px] ${
              isHome ? 'bg-white/10 text-[#EEF3F8] font-semibold' : 'text-[#C5D5E8]'
            }`}
          >
            Home / FIORA
          </button>
          {PRIMARY_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToNode(item.nodeId, { openState: 'contextual' })}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm min-h-[44px] ${
                activeRegionNavId === item.id
                  ? 'bg-white/10 text-[#EEF3F8] font-semibold'
                  : 'text-[#C5D5E8]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="border-t border-[#EEF3F8]/10 mt-2 pt-2 space-y-1">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleStartTour();
              }}
              className="w-full text-left px-3 py-3 rounded-lg text-sm min-h-[44px] text-[#0DD3BC] inline-flex items-center gap-2"
            >
              <PlayCircle className="w-4 h-4" />
              5-step Guided Tour
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                toggleReadingView(true);
              }}
              className="w-full text-left px-3 py-3 rounded-lg text-sm min-h-[44px] text-[#CBD8E8] inline-flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              Reading view (R)
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIndexOpen(true);
              }}
              className="w-full text-left px-3 py-3 rounded-lg text-sm min-h-[44px] text-[#A6B9D1] inline-flex items-center gap-2"
            >
              <List className="w-4 h-4" />
              Full accessible directory
            </button>
          </div>
        </nav>
      )}

      {/* 4. FALLBACK HOME CARD (Mobile / short viewports < 768x480; exact A1 copy + >=44px touch targets) */}
      {isHome && !isPhysicalHomeActive && !tourActive && (
        <main
          id="main-content"
          className="fixed bottom-16 md:bottom-14 left-4 right-4 md:right-auto md:left-7 z-20 md:max-w-md pointer-events-none"
        >
          <div
            className="pointer-events-auto rounded-2xl border border-[#EEF3F8]/14 p-5 space-y-4 shadow-[0_24px_64px_rgba(3,7,14,0.7)]"
            style={{ backgroundColor: 'rgba(10, 18, 31, 0.92)' }}
          >
            <div className="space-y-1.5">
              <p className="font-mono text-xs uppercase tracking-wider text-[#A6B9D1]">
                FIORA · Analytics company
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#EEF3F8] leading-[1.08]">
                Analytics, reimagined.
              </h1>
              <p className="text-[16px] text-[#D0DCEA] leading-relaxed">
                We turn complex systems into living pictures you can explore, test and decide on.
              </p>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#EEF3F8]/10 text-sm">
              <button
                type="button"
                onClick={() => navigateToNode('strata', { openState: 'contextual' })}
                className="w-full min-h-[44px] text-left flex items-center justify-between gap-2 text-[#EEF3F8]"
              >
                <span>
                  <strong className="text-[#E59A38]">Strata:</strong> see a bank as a living system
                </span>
                <ArrowRight className="w-4 h-4 text-[#E59A38] shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => navigateToNode('iris', { openState: 'contextual' })}
                className="w-full min-h-[44px] text-left flex items-center justify-between gap-2 text-[#EEF3F8]"
              >
                <span>
                  <strong className="text-[#0DD3BC]">Iris:</strong> see a physical space as it
                  really operates
                </span>
                <ArrowRight className="w-4 h-4 text-[#0DD3BC] shrink-0" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleStartTour}
                className="min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                Explore the universe
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateToNode('contact', { openState: 'contextual' })}
                className="min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium text-[#EEF3F8] border border-[#EEF3F8]/18 hover:bg-white/8 whitespace-nowrap"
              >
                Talk to FIORA
              </button>
            </div>
          </div>
        </main>
      )}

      {/* 4b. 5-STEP GUIDED TOUR OVERLAY (A3) */}
      {tourStepIndex !== null && (
        <GuidedTourOverlay
          stepIndex={tourStepIndex}
          steps={GUIDED_TOUR_STEPS}
          onSelectStep={(idx) => setTourStepIndex(idx)}
          onExit={() => setTourStepIndex(null)}
          onExploreStrata={() => navigateToNode('strata', { openState: 'contextual' })}
        />
      )}

      {/* 5. SPATIALLY ANCHORED 2D PAGE (Mobile fallback & expanded lab views) */}
      {(pageState === 'contextual' || pageState === 'expanded') &&
        selectedNode.id !== 'fiora' &&
        !isPhysicalDestinationActive && (
          <SpatialPage
            node={selectedNode}
            pageState={pageState}
            pageSide={pageSide}
            stageIndex={
              selectedNode.id === 'strata' || selectedNode.id === 'iris'
                ? stageByJourney[selectedNode.id]
                : 0
            }
            perspective={productPerspective}
            dimLabMode={dimLabMode}
            contactPrefill={contactPrefill}
            containerRef={pageElRef}
            onChangePageState={(next) => updatePageState(next)}
            onClose={() => updatePageState(null)}
            onSelectStage={handleSelectStage}
            onChangePerspective={handleChangePerspective}
            onChangeDimLabMode={setDimLabMode}
            onTravelToNode={(id, opts) =>
              navigateToNode(id, {
                openState: opts?.openState ?? 'contextual',
                prefill: opts?.prefill,
              })
            }
            onWatchVideo={handleWatchVideo}
            onLegacyNavigate={handleLegacyNavigate}
          />
        )}

      {/* 6. FULL-SCREEN FACE-ON READER / FOCUS VIEW (16-18px body, ~70ch measure, Esc exits) */}
      {pageState === 'focus' && selectedNode.id !== 'fiora' && (
        <div
          id="main-content"
          role="dialog"
          aria-modal="true"
          aria-label={selectedNode.label}
          className="fixed inset-x-0 top-14 bottom-0 z-40 overflow-y-auto bg-[#0A121F]"
        >
          <div
            className="sticky top-0 z-20 px-4 sm:px-8 h-12 border-b border-[#EEF3F8]/12 flex items-center justify-between gap-4"
            style={{ backgroundColor: 'rgba(7, 13, 23, 0.96)' }}
          >
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => updatePageState('expanded')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0DD3BC] hover:text-[#24E3CE] whitespace-nowrap"
              >
                <Columns2 className="w-3.5 h-3.5" />
                Back to spatial page
              </button>
              <button
                type="button"
                onClick={() => updatePageState(null)}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#A6B9D1] hover:text-[#EEF3F8] whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5" />
                View 3D universe
              </button>
            </div>

            <div className="flex items-center gap-2.5 min-w-0 text-xs">
              <span className="text-[#A6B9D1] truncate">
                {breadcrumbs.map((b) => b.shortLabel || b.label).join(' / ')}
              </span>
              <HonestyTag status={selectedNode.statusTag} />
            </div>
          </div>

          <div className="pb-16">
            {selectedNode.panelKind === 'product' && selectedNode.productId && (
              <ProductDetailPage
                productId={selectedNode.productId}
                initialPerspective={productPerspective}
                embedded
                onNavigate={handleLegacyNavigate}
                onWatchVideo={handleWatchVideo}
              />
            )}

            {selectedNode.panelKind === 'approach' && (
              <ApproachPage onNavigate={handleLegacyNavigate} />
            )}

            {selectedNode.panelKind === 'dimension' && selectedNode.dimensionId && (
              <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 space-y-6">
                <div className="space-y-2.5 max-w-[70ch]">
                  <div className="flex items-center gap-2.5 text-xs text-[#A6B9D1]">
                    <span>Interactive dimension lab</span>
                    <span aria-hidden="true">·</span>
                    <HonestyTag status={selectedNode.statusTag} />
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#EEF3F8]">
                    {selectedNode.label}
                  </h2>
                  <p className="text-[16px] sm:text-[18px] text-[#C5D5E8] leading-relaxed">
                    {selectedNode.summary}
                  </p>
                </div>
                <div className="rounded-3xl bg-[#0C1626] border border-[#EEF3F8]/14 p-5 sm:p-8">
                  <DimensionVisual
                    dimensionId={selectedNode.dimensionId}
                    mode={dimLabMode}
                    onModeChange={setDimLabMode}
                  />
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigateToNode('approach', { openState: 'focus' })}
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#EEF3F8] text-[#0A121F]"
                  >
                    Open all 5 dimensions
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePageState('contextual')}
                    className="px-4 py-2.5 rounded-xl text-xs font-medium text-[#EEF3F8] border border-[#EEF3F8]/18"
                  >
                    Back to spatial node
                  </button>
                </div>
              </div>
            )}

            {selectedNode.panelKind === 'insights' && (
              <InsightsPage onNavigate={handleLegacyNavigate} />
            )}

            {selectedNode.panelKind === 'article' && activeArticle && (
              <article className="max-w-[70ch] mx-auto px-5 sm:px-8 py-12 space-y-8">
                <div className="space-y-3 border-b border-[#EEF3F8]/12 pb-6">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-[#A6B9D1]">
                    <span className="text-[#0DD3BC] font-medium">{activeArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeArticle.readTime}</span>
                    {activeArticle.publishedDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{activeArticle.publishedDate}</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#EEF3F8] leading-tight">
                    {activeArticle.title}
                  </h2>
                  <p className="text-[17px] sm:text-[18px] text-[#C5D5E8] leading-relaxed">
                    {activeArticle.summary}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-[#0C1626] border border-[#EEF3F8]/12 space-y-2.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#E59A38]">
                    Key takeaways
                  </div>
                  <ul className="space-y-2 text-[15px] text-[#D0DCEA]">
                    {activeArticle.keyTakeaways.map((kt) => (
                      <li key={kt}>— {kt}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-6">
                  {activeArticle.sections.map((sec) => (
                    <section key={sec.heading} className="space-y-2">
                      <h3 className="font-display text-xl font-semibold text-[#EEF3F8]">
                        {sec.heading}
                      </h3>
                      <p className="text-[16px] sm:text-[17px] text-[#C5D5E8] leading-[1.7]">
                        {sec.body}
                      </p>
                    </section>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => navigateToNode('insights', { openState: 'focus' })}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 text-[#EEF3F8] border border-[#EEF3F8]/16"
                >
                  Browse all notes
                </button>
              </article>
            )}

            {selectedNode.panelKind === 'about' && (
              <AboutPage onNavigate={handleLegacyNavigate} />
            )}

            {selectedNode.panelKind === 'contact' && <ContactPage prefill={contactPrefill} />}
          </div>
        </div>
      )}

      {/* LIVE TOPOLOGY MINIMAP (Opt-in helper) */}
      {minimapOpen && pageState !== 'focus' && (
        <div
          className={`hidden lg:block fixed bottom-16 z-20 ${
            pageState && pageSide === 'left' ? 'right-6' : 'left-7'
          }`}
        >
          <SpatialMinimap
            selectedNodeId={selectedNodeId}
            cameraTarget={cameraTarget}
            onSelectRegion={(nid) =>
              navigateToNode(nid, { openState: nid === 'fiora' ? null : 'contextual' })
            }
          />
        </div>
      )}

      {/* QUIET BOTTOM SPATIAL UTILITY STRIP + CHAOS->ORDER SLIDER (A4, C2, C3) */}
      {pageState !== 'focus' && (
        <div
          className={`fixed bottom-3 z-20 flex flex-col gap-1 ${
            pageState && pageSide === 'left' ? 'right-4 md:right-6 items-end' : 'left-4 md:left-7 items-start'
          } ${pageState && !isDesktop ? 'hidden' : 'flex'}`}
        >


          <div
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#EEF3F8]/12"
            style={{ backgroundColor: 'rgba(10, 18, 31, 0.90)' }}
          >
            <button
              type="button"
              onClick={handleGoBack}
              title="Back to previous destination"
              aria-label="Back to previous destination"
              className="p-2 md:p-1.5 rounded-lg text-[#B5C6DC] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigateToNode('fiora', { openState: null })}
              title="Return to Home origin (0)"
              aria-label="Return to Home origin"
              className="p-2 md:p-1.5 rounded-lg text-[#B5C6DC] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setRecenterSeq((s) => s + 1)}
              title="Re-centre camera view"
              aria-label="Re-centre camera view"
              className="p-2 md:p-1.5 rounded-lg text-[#B5C6DC] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors inline-flex items-center gap-1 text-xs"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Re-centre</span>
            </button>
            <button
              type="button"
              onClick={() => setMinimapOpen((m) => !m)}
              title="Toggle universe map"
              aria-label="Toggle universe map"
              aria-pressed={minimapOpen}
              className={`hidden lg:inline-flex p-1.5 rounded-lg transition-colors ${
                minimapOpen
                  ? 'text-[#0DD3BC] bg-[#0DD3BC]/12'
                  : 'text-[#B5C6DC] hover:text-[#EEF3F8] hover:bg-white/8'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIndexOpen(true)}
              title="Open accessible destination list"
              aria-label="Open accessible destination list"
              className="p-2 md:p-1.5 rounded-lg text-[#B5C6DC] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toggleReadingView(true)}
              title="Switch to 2D Reading view (R)"
              aria-label="Switch to 2D Reading view"
              className="inline-flex items-center gap-1 px-2 py-1.5 md:py-1 rounded-lg text-xs font-medium text-[#CBD8E8] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#7CC7E8]" />
              <span>Reading view</span>
            </button>
          </div>
        </div>
      )}



      {/* SEARCH MODAL (Cmd/Ctrl+K or '/') */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search FIORA destinations"
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-[#070D17]/84"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#EEF3F8]/18 bg-[#0C1626] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.75)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[#EEF3F8]/10">
              <Search className="w-4 h-4 text-[#A6B9D1] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Go to Strata, Iris, Approach, Liquidity, Zones..."
                className="w-full bg-transparent text-sm text-[#EEF3F8] placeholder-[#6F829D] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1 rounded text-[#A6B9D1] hover:text-[#EEF3F8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pinned Primary Action (C1) */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setSearchQuery('');
                navigateToNode('contact', { openState: 'contextual' });
              }}
              className="w-full text-left px-4 py-2.5 bg-[#0DD3BC]/10 hover:bg-[#0DD3BC]/18 border-b border-[#0DD3BC]/25 flex items-center justify-between gap-3 transition-colors"
            >
              <span className="text-xs font-semibold text-[#97F2E8]">
                Book a conversation · 20-minute walkthrough with FIORA
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0DD3BC]" />
            </button>

            <div className="max-h-80 overflow-y-auto divide-y divide-[#EEF3F8]/6">
              {searchResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#A6B9D1]">
                  No matching destinations in the FIORA universe.
                </div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery('');
                      navigateToNode(item.id, {
                        openState: item.id === 'fiora' ? null : 'contextual',
                      });
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-white/6 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#EEF3F8] truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-[#A6B9D1] truncate mt-0.5">
                        {REGION_META[item.region].label} · {item.summary}
                      </div>
                    </div>
                    <HonestyTag status={item.statusTag} />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ACCESSIBLE STRUCTURED DIRECTORY */}
      {indexOpen && (
        <SpatialAccessibleIndex
          onClose={() => setIndexOpen(false)}
          onSelectAndTravel={(node) =>
            navigateToNode(node.id, {
              openState: node.id === 'fiora' ? null : 'contextual',
            })
          }
          onOpenExperience={(node) => navigateToNode(node.id, { openState: 'expanded' })}
        />
      )}

      {/* SHARED VIDEO CHAPTER MODAL */}
      <VideoPlayerModal
        product={activeVideoProduct}
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />

      {/* Screen-reader live region announcing active spatial destination */}
      <div className="sr-only" aria-live="polite">
        Current page: {breadcrumbs.map((b) => b.label).join(', ')}. {selectedNode.summary}
      </div>
    </div>
  );
};
