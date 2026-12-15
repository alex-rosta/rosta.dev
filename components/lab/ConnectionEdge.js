import { memo, useState } from 'react';
import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { accentOf, LINES } from './theme';

// A label needs about this much line (in diagram units) to sit on without hiding
// it. Shorter connections are only labelled while pointed at; the detail panel
// names them anyway.
const ROOM_FOR_LABEL = { horizontal: 110, vertical: 48 };

// One connection on the diagram. Its colour and dash pattern say what kind of
// relationship it is; `data.state` says whether it is emphasised, dimmed or
// neither. The label is shown while the line is emphasised or pointed at.
function ConnectionEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
}) {
  const { connection, state } = data;
  const [hovered, setHovered] = useState(false);
  const accent = accentOf(connection.accent);
  const active = state === 'active';
  const roomForLabel =
    Math.abs(targetX - sourceX) >= ROOM_FOR_LABEL.horizontal ||
    Math.abs(targetY - sourceY) >= ROOM_FOR_LABEL.vertical;

  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 14,
  });

  return (
    <>
      <g
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <BaseEdge
          id={id}
          path={path}
          markerEnd={markerEnd}
          className={cn(
            'transition-opacity duration-300',
            active &&
              connection.animated &&
              'motion-safe:animate-[dashFlow_1.1s_linear_infinite]'
          )}
          style={{
            stroke: accent.hex,
            strokeWidth: active || hovered ? 2 : 1.5,
            strokeDasharray: LINES[connection.line],
            strokeLinecap: connection.line === 'dotted' ? 'round' : undefined,
            opacity: state === 'dimmed' ? 0.12 : active || hovered ? 1 : 0.55,
            filter: active ? `drop-shadow(0 0 5px ${accent.hex})` : undefined,
          }}
        />
      </g>

      {(hovered || (active && roomForLabel)) && (
        <EdgeLabelRenderer>
          <div
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
            className={cn(
              'pointer-events-none absolute z-10 whitespace-nowrap rounded-md border border-neutral-700 bg-neutral-950/95 px-1.5 py-0.5 text-[10px] font-medium motion-safe:animate-[fadeIn_0.3s_ease-out]',
              accent.text
            )}
          >
            {connection.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export default memo(ConnectionEdge);
