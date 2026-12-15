import { cn } from '@/lib/utils';
import { accentOf, LINES } from './theme';

function LineSample({ type }) {
  const { hex } = accentOf(type.accent);

  return (
    <svg
      width="34"
      height="10"
      viewBox="0 0 34 10"
      className="shrink-0"
      aria-hidden="true"
    >
      <line
        x1="1"
        y1="5"
        x2={type.directed ? 25 : 33}
        y2="5"
        stroke={hex}
        strokeWidth="1.75"
        strokeDasharray={LINES[type.line]}
        strokeLinecap={type.line === 'dotted' ? 'round' : undefined}
      />
      {type.directed && <path d="M25 1.5 L33 5 L25 8.5 Z" fill={hex} />}
    </svg>
  );
}

// The strip under the diagram: what the component colours and the line styles
// mean. On narrow screens it scrolls sideways instead of taking height from the
// diagram.
export default function DiagramLegend({ graph }) {
  return (
    <div className="border-t border-neutral-800 px-4 py-2.5 text-xs text-neutral-300">
      <div className="no-visible-scrollbar flex items-center gap-x-8 gap-y-2 overflow-x-auto whitespace-nowrap md:flex-wrap md:overflow-visible">
        <ul
          aria-label="Component types"
          className="flex items-center gap-x-4 gap-y-2 md:flex-wrap"
        >
          {graph.categories.map((category) => (
            <li key={category.id} className="flex items-center gap-1.5">
              <span
                className={cn(
                  'h-2 w-2 shrink-0 rounded-full',
                  accentOf(category.accent).dot
                )}
              />
              {category.label}
            </li>
          ))}
        </ul>

        <span
          className="h-4 w-px shrink-0 bg-neutral-800 md:hidden"
          aria-hidden="true"
        />

        <ul
          aria-label="Connection types"
          className="flex items-center gap-x-4 gap-y-2 md:flex-wrap"
        >
          {graph.connectionTypes.map((type) => (
            <li
              key={type.id}
              className="flex items-center gap-2"
              title={type.description}
            >
              <LineSample type={type} />
              {type.label}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">
        Lines show how components relate; none of them is a physical network
        cable. Drag to pan. Pinch, or hold Ctrl and scroll, to zoom.
      </p>
    </div>
  );
}
