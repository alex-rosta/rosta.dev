import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  ReactFlowProvider,
  useNodesInitialized,
  useReactFlow,
} from '@xyflow/react';
import { getEmphasis, NODE_HEIGHT, NODE_WIDTH } from '@/lib/homelab-graph';
import { cn } from '@/lib/utils';
import DetailPanel from './DetailPanel';
import DiagramLegend from './DiagramLegend';
import DiagramToolbar from './DiagramToolbar';
import HomelabDiagram, { VIEW_MARGIN, ZOOM_RANGE } from './HomelabDiagram';

// Must match the detail panel's size in DetailPanel.js: its width plus margin on
// wide screens, and the share of the canvas height it may cover as a bottom sheet.
const PANEL_WIDTH = 352;
const SHEET_SHARE = 0.62;

const LOCATE_ZOOM = 0.9;

// Extra room around a group of components the view is framed on, and how far it
// may zoom in on a small group.
const GROUP_PADDING = 56;
const GROUP_MAX_ZOOM = 1.1;

const isWide = () => window.matchMedia('(min-width: 768px)').matches;
const animationMs = (ms) =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms;

function Explorer({ graph, locateRequest }) {
  const flow = useReactFlow();
  const diagramReady = useNodesInitialized();

  const canvasRef = useRef(null);
  const panelHeadingRef = useRef(null);
  const usingKeyboard = useRef(false);

  const [selectedId, setSelectedId] = useState(null);
  const [flowId, setFlowId] = useState(null);
  const [hiddenLayers, setHiddenLayers] = useState(() => new Set());
  const [expanded, setExpanded] = useState(false);

  // Read by `frame`, which should not change identity when these do.
  const latest = useRef({});
  latest.current = { panelOpen: selectedId !== null, hiddenLayers };

  const selected =
    graph.components.find((item) => item.id === selectedId) ?? null;
  const activeFlow = graph.flows.find((item) => item.id === flowId) ?? null;

  const emphasis = useMemo(
    () => getEmphasis(graph, { selectedId, flowId }),
    [graph, selectedId, flowId]
  );

  // The part of the canvas that the detail panel does not cover.
  const freeArea = useCallback((panelOpen) => {
    const { width, height } = canvasRef.current.getBoundingClientRect();
    const wide = isWide();

    return {
      left: VIEW_MARGIN,
      top: VIEW_MARGIN,
      right: width - VIEW_MARGIN - (panelOpen && wide ? PANEL_WIDTH : 0),
      bottom:
        height - VIEW_MARGIN - (panelOpen && !wide ? height * SHEET_SHARE : 0),
      width,
      height,
    };
  }, []);

  // Moves the view just enough to bring a component, and if there is room
  // everything connected to it, out from under the detail panel. With `centre`
  // the component is put in the middle and zoomed to a readable size instead, for
  // components picked from the search or a list rather than from the diagram.
  const reveal = useCallback(
    (id, { centre = false } = {}) => {
      const component = graph.components.find((item) => item.id === id);
      if (!component || !canvasRef.current) return;

      const area = freeArea(true);
      const view = flow.getViewport();
      const zoom = centre ? Math.max(view.zoom, LOCATE_ZOOM) : view.zoom;
      let { x, y } = view;

      const boxAround = (components) => ({
        left: Math.min(...components.map((item) => item.position.x)),
        top: Math.min(...components.map((item) => item.position.y)),
        right:
          Math.max(...components.map((item) => item.position.x)) + NODE_WIDTH,
        bottom:
          Math.max(...components.map((item) => item.position.y)) + NODE_HEIGHT,
      });
      const fits = (box) =>
        (box.right - box.left) * zoom <= area.right - area.left &&
        (box.bottom - box.top) * zoom <= area.bottom - area.top;

      const own = boxAround([component]);
      const neighbourhood = boxAround([
        component,
        ...component.links.map((link) =>
          graph.components.find((item) => item.id === link.other)
        ),
      ]);

      if (centre) {
        x = (area.left + area.right) / 2 - ((own.left + own.right) / 2) * zoom;
        y = (area.top + area.bottom) / 2 - ((own.top + own.bottom) / 2) * zoom;
      } else {
        const box = fits(neighbourhood) ? neighbourhood : own;
        const left = box.left * zoom + x;
        const top = box.top * zoom + y;
        const right = box.right * zoom + x;
        const bottom = box.bottom * zoom + y;

        if (left < area.left) x += area.left - left;
        else if (right > area.right) x -= right - area.right;
        if (top < area.top) y += area.top - top;
        else if (bottom > area.bottom) y -= bottom - area.bottom;
      }

      if (x !== view.x || y !== view.y || zoom !== view.zoom) {
        flow.setViewport({ x, y, zoom }, { duration: animationMs(450) });
      }
    },
    [graph, flow, freeArea]
  );

  // Frames the whole diagram, or just the given components, in the part of the
  // canvas that the detail panel does not cover. It measures the canvas itself
  // rather than asking React Flow, which only learns about a new size (after
  // entering fullscreen, say) a frame later.
  const frame = useCallback(
    (componentIds) => {
      const { panelOpen, hiddenLayers: hidden } = latest.current;
      const visibleLayers = graph.layers.filter(
        (layer) => !hidden.has(layer.id)
      );

      const boxes = componentIds
        ? graph.components
            .filter(
              (item) =>
                componentIds.includes(item.id) && !hidden.has(item.layer)
            )
            .map((item) => ({
              ...item.position,
              width: NODE_WIDTH,
              height: NODE_HEIGHT,
            }))
        : visibleLayers.map((layer) => layer.bounds);
      if (boxes.length === 0) return;

      const left = Math.min(...boxes.map((box) => box.x));
      const top = Math.min(...boxes.map((box) => box.y));
      const width = Math.max(...boxes.map((box) => box.x + box.width)) - left;
      const height = Math.max(...boxes.map((box) => box.y + box.height)) - top;

      const area = freeArea(panelOpen);
      const padding = componentIds ? GROUP_PADDING : 0;
      const roomX = area.right - area.left - padding * 2;
      const roomY = area.bottom - area.top - padding * 2;

      const zoom = Math.min(
        Math.max(Math.min(roomX / width, roomY / height), ZOOM_RANGE.min),
        componentIds ? GROUP_MAX_ZOOM : ZOOM_RANGE.max
      );

      flow.setViewport(
        {
          x: area.left + padding + (roomX - width * zoom) / 2 - left * zoom,
          y: area.top + padding + (roomY - height * zoom) / 2 - top * zoom,
          zoom,
        },
        { duration: animationMs(450) }
      );
    },
    [graph, flow, freeArea]
  );

  // Selecting from the diagram itself.
  const handleSelect = useCallback(
    (id) => {
      setSelectedId(id);
      if (id) reveal(id);
    },
    [reveal]
  );

  // Selecting from somewhere else: the search, a connection in the detail panel
  // or the component list below the diagram.
  const locate = useCallback(
    (id) => {
      const component = graph.components.find((item) => item.id === id);
      if (!component) return;

      setHiddenLayers((current) => {
        if (!current.has(component.layer)) return current;
        const next = new Set(current);
        next.delete(component.layer);
        return next;
      });
      setSelectedId(id);
      reveal(id, { centre: true });
    },
    [graph, reveal]
  );

  const close = useCallback(() => {
    const id = selectedId;
    setSelectedId(null);

    // Hand keyboard focus back to the component the panel was opened from.
    if (id && usingKeyboard.current) {
      canvasRef.current
        ?.querySelector(`.react-flow__node[data-id="${CSS.escape(id)}"]`)
        ?.focus({ preventScroll: true });
    }
  }, [selectedId]);

  const toggleLayer = useCallback(
    (layerId) => {
      setHiddenLayers((current) => {
        const next = new Set(current);
        if (next.has(layerId)) next.delete(layerId);
        else next.add(layerId);
        return next;
      });
      if (selected?.layer === layerId) setSelectedId(null);
    },
    [selected]
  );

  // Keyboard users get moved into the panel when it opens; otherwise they would
  // have to tab through the rest of the diagram to reach it.
  useEffect(() => {
    if (selectedId && usingKeyboard.current) {
      panelHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [selectedId]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key !== 'Escape') return;
      if (selectedId) close();
      else if (expanded) setExpanded(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [selectedId, expanded, close]);

  // Fullscreen covers the page, so the page behind it should not scroll.
  useEffect(() => {
    if (!expanded) return;

    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [expanded]);

  // Entering or leaving fullscreen and switching flows both change what the view
  // should show (and the size of the canvas): frame the active flow, or else the
  // whole diagram.
  const framedFor = useRef({ expanded, flowId });
  useEffect(() => {
    const framed = framedFor.current;
    if (framed.expanded === expanded && framed.flowId === flowId) return;
    framedFor.current = { expanded, flowId };

    frame(activeFlow?.componentIds);
  }, [expanded, flowId, activeFlow, frame]);

  // A request from the page, e.g. "Show in diagram" in the component list. It can
  // arrive before the diagram has finished loading, so wait until it is ready.
  useEffect(() => {
    if (!locateRequest || !diagramReady) return;

    const frame = requestAnimationFrame(() => locate(locateRequest.id));
    return () => cancelAnimationFrame(frame);
  }, [locateRequest, diagramReady, locate]);

  return (
    <section
      aria-label="Interactive homelab architecture diagram"
      onKeyDownCapture={() => (usingKeyboard.current = true)}
      onPointerDownCapture={() => (usingKeyboard.current = false)}
      className={cn(
        'flex flex-col overflow-hidden border-neutral-800 bg-[#0b0b0c] text-neutral-200',
        expanded
          ? 'fixed inset-0 z-[60]'
          : 'relative h-[85vh] min-h-[560px] rounded-2xl border'
      )}
    >
      <DiagramToolbar
        graph={graph}
        flowId={flowId}
        onFlowChange={setFlowId}
        hiddenLayers={hiddenLayers}
        onToggleLayer={toggleLayer}
        onPick={locate}
        onZoomIn={() => flow.zoomIn({ duration: animationMs(200) })}
        onZoomOut={() => flow.zoomOut({ duration: animationMs(200) })}
        onResetView={() => frame()}
        expanded={expanded}
        onToggleExpanded={() => setExpanded((value) => !value)}
      />

      {activeFlow && (
        <p className="border-b border-neutral-800 bg-emerald-400/[0.04] px-4 py-2 text-xs leading-relaxed text-neutral-300 motion-safe:animate-[fadeIn_0.3s_ease-out]">
          <span className="font-semibold text-emerald-300">
            {activeFlow.title}.
          </span>{' '}
          {activeFlow.description}
        </p>
      )}

      <div ref={canvasRef} className="relative min-h-0 flex-1">
        <HomelabDiagram
          graph={graph}
          emphasis={emphasis}
          hiddenLayers={hiddenLayers}
          selectedId={selectedId}
          onSelect={handleSelect}
          scrollToZoom={expanded}
        />

        <AnimatePresence>
          {selected && (
            <DetailPanel
              ref={panelHeadingRef}
              graph={graph}
              component={selected}
              onSelect={locate}
              onClose={close}
            />
          )}
        </AnimatePresence>
      </div>

      <DiagramLegend graph={graph} />
    </section>
  );
}

// Client-only entry point (loaded with next/dynamic from pages/lab.js): toolbar,
// diagram, detail panel and legend around one shared React Flow instance.
export default function HomelabExplorer(props) {
  return (
    <ReactFlowProvider>
      <Explorer {...props} />
    </ReactFlowProvider>
  );
}
