import { Fragment, memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { accentOf, iconOf } from './theme';

const SIDES = [
  ['top', Position.Top],
  ['right', Position.Right],
  ['bottom', Position.Bottom],
  ['left', Position.Left],
];

export const handleId = (kind, side) => `${kind}-${side}`;

// One infrastructure component on the diagram. React Flow wraps this in a
// focusable element and tells it whether it is selected; `data.state` says how it
// relates to whatever is currently emphasised.
function ComponentNode({ data, selected }) {
  const { component, state } = data;
  const accent = accentOf(component.accent);
  const Icon = iconOf(component.icon);

  return (
    <div
      className={cn(
        'flex h-full w-full cursor-pointer items-center gap-3 rounded-xl border bg-neutral-900 px-3 transition-[border-color,box-shadow,opacity,transform] duration-300',
        selected
          ? accent.selected
          : state === 'related'
            ? accent.related
            : cn('border-neutral-800 hover:-translate-y-0.5', accent.hover),
        state === 'dimmed' && 'opacity-25'
      )}
    >
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
          accent.tile
        )}
      >
        <Icon className="h-5 w-5" stroke={1.6} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-tight text-white">
          {component.title}
        </span>
        <span className="mt-0.5 block truncate text-xs leading-tight text-neutral-400">
          {component.subtitle}
        </span>
      </span>

      {/* Invisible attachment points: one per side for lines leaving and entering. */}
      {SIDES.map(([side, position]) => (
        <Fragment key={side}>
          <Handle
            type="source"
            id={handleId('source', side)}
            position={position}
            isConnectable={false}
            className="!pointer-events-none !h-px !min-h-0 !w-px !min-w-0 !border-0 !bg-transparent"
          />
          <Handle
            type="target"
            id={handleId('target', side)}
            position={position}
            isConnectable={false}
            className="!pointer-events-none !h-px !min-h-0 !w-px !min-w-0 !border-0 !bg-transparent"
          />
        </Fragment>
      ))}
    </div>
  );
}

export default memo(ComponentNode);
