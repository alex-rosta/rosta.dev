import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Background,
  BackgroundVariant,
  MarkerType,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from '@xyflow/react';
import '@xyflow/react/base.css';
import { NODE_HEIGHT, NODE_WIDTH } from '@/lib/homelab-graph';
import ComponentNode, { handleId } from './ComponentNode';
import ConnectionEdge from './ConnectionEdge';
import LayerNode from './LayerNode';
import { accentOf } from './theme';

// Defined once, outside the component: React Flow re-mounts every node and edge
// if these objects change identity between renders.
const NODE_TYPES = { component: ComponentNode, layer: LayerNode };
const EDGE_TYPES = { connection: ConnectionEdge };

export const ZOOM_RANGE = { min: 0.2, max: 1.75 };

// Space kept free between the diagram and the edge of the canvas, in pixels.
export const VIEW_MARGIN = 16;

// Above this many components, only what is inside the viewport is rendered.
const VIRTUALISE_ABOVE = 80;

const ARIA_LABELS = {
  'node.a11yDescription.default':
    'Press Enter or Space to open the details of this component. Press Escape to close them.',
};

const layerNodeId = (layerId) => `layer:${layerId}`;

function toFlowNodes(graph) {
  const layers = graph.layers.map((layer) => ({
    id: layerNodeId(layer.id),
    type: 'layer',
    position: { x: layer.bounds.x, y: layer.bounds.y },
    width: layer.bounds.width,
    height: layer.bounds.height,
    data: { layer },
    selectable: false,
    focusable: false,
    draggable: false,
    zIndex: -1,
    style: { pointerEvents: 'none' },
  }));

  const components = graph.components.map((component) => ({
    id: component.id,
    type: 'component',
    position: component.position,
    width: NODE_WIDTH,
    height: NODE_HEIGHT,
    data: { component, state: 'idle' },
    ariaLabel: `${component.name}. ${component.subtitle}. ${component.layerTitle} layer.`,
    ariaRole: 'button',
    className:
      'rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950',
  }));

  return [...layers, ...components];
}

function toFlowEdges(graph) {
  return graph.connections.map((connection) => ({
    id: connection.id,
    type: 'connection',
    source: connection.from,
    target: connection.to,
    sourceHandle: handleId('source', connection.sourceSide),
    targetHandle: handleId('target', connection.targetSide),
    data: { connection, state: 'idle' },
    markerEnd: connection.directed
      ? {
          type: MarkerType.ArrowClosed,
          color: accentOf(connection.accent).hex,
          width: 16,
          height: 16,
        }
      : undefined,
    selectable: false,
    focusable: false,
  }));
}

// Returns the same object when nothing changed, so React Flow only re-renders the
// nodes and edges whose appearance is actually different.
function withChanges(element, changes) {
  const stateChanged =
    'state' in changes && element.data.state !== changes.state;
  const flagsChanged = Object.keys(changes).some(
    (key) => key !== 'state' && Boolean(element[key]) !== changes[key]
  );
  if (!stateChanged && !flagsChanged) return element;

  const { state, ...flags } = changes;
  return {
    ...element,
    ...flags,
    data: stateChanged ? { ...element.data, state } : element.data,
  };
}

// The React Flow canvas. It only draws and reports: which component is selected,
// what is emphasised and which layers are hidden are all decided by the parent.
export default function HomelabDiagram({
  graph,
  emphasis,
  hiddenLayers,
  selectedId,
  onSelect,
  scrollToZoom,
}) {
  const initialNodes = useMemo(() => toFlowNodes(graph), [graph]);
  const initialEdges = useMemo(() => toFlowEdges(graph), [graph]);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;

  useEffect(() => {
    const layerOf = new Map(
      graph.components.map((component) => [component.id, component.layer])
    );
    const isHidden = (componentId) =>
      hiddenLayers.has(layerOf.get(componentId));

    setNodes((current) =>
      current.map((node) => {
        if (node.type === 'layer') {
          return withChanges(node, {
            hidden: hiddenLayers.has(node.data.layer.id),
          });
        }
        return withChanges(node, {
          hidden: isHidden(node.id),
          selected: node.id === selectedId,
          state: !emphasis
            ? 'idle'
            : emphasis.components.has(node.id)
              ? 'related'
              : 'dimmed',
        });
      })
    );

    setEdges((current) =>
      current.map((edge) =>
        withChanges(edge, {
          hidden: isHidden(edge.source) || isHidden(edge.target),
          state: !emphasis
            ? 'idle'
            : emphasis.connections.has(edge.id)
              ? 'active'
              : 'dimmed',
        })
      )
    );
  }, [graph, emphasis, hiddenLayers, selectedId, setNodes, setEdges]);

  // Clicks, Enter/Space on a focused node and clicks on the empty canvas all
  // arrive here as selection changes.
  const handleNodesChange = useCallback(
    (changes) => {
      onNodesChange(changes);

      const selections = changes.getByType('select');
      const picked = selections.find((change) => change.selected);

      if (picked) onSelect(picked.id);
      else if (selections.some((change) => change.id === selectedRef.current)) {
        onSelect(null);
      }
    },
    [onNodesChange, onSelect]
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      edgeTypes={EDGE_TYPES}
      onNodesChange={handleNodesChange}
      onEdgesChange={onEdgesChange}
      fitView
      fitViewOptions={{ padding: `${VIEW_MARGIN}px` }}
      minZoom={ZOOM_RANGE.min}
      maxZoom={ZOOM_RANGE.max}
      nodesDraggable={false}
      nodesConnectable={false}
      edgesFocusable={false}
      edgesReconnectable={false}
      deleteKeyCode={null}
      selectionKeyCode={null}
      multiSelectionKeyCode={null}
      zoomOnDoubleClick={false}
      // Keeps the lines of a selected component below their labels.
      elevateEdgesOnSelect={false}
      zoomOnScroll={scrollToZoom}
      preventScrolling={scrollToZoom}
      onlyRenderVisibleElements={graph.components.length > VIRTUALISE_ABOVE}
      forceColorMode="dark"
      ariaLabelConfig={ARIA_LABELS}
      aria-label="Homelab architecture diagram"
    >
      <Background
        variant={BackgroundVariant.Dots}
        gap={24}
        size={1.2}
        color="#2a2a2a"
        bgColor="transparent"
      />
    </ReactFlow>
  );
}
