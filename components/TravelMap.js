import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { cn } from '@/lib/utils';

const MAX_LABEL_CITIES = 4;

const LABEL_CLASSES =
  'absolute z-10 -mt-4 max-w-[16rem] rounded-lg border border-neutral-200 bg-white/95 px-3 py-2 text-left shadow-xl shadow-black/10 backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/95 dark:shadow-black/40';

const FADE = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.15 },
};

export const destinationId = (code) => `destination-${code.toLowerCase()}`;

function summariseCities(cities) {
  const names = cities.slice(0, MAX_LABEL_CITIES).map((city) => city.name);
  const hidden = cities.length - names.length;
  return hidden > 0 ? `${names.join(', ')} +${hidden} more` : names.join(', ');
}

const percent = (fraction) => `${Math.min(Math.max(fraction, 0), 1) * 100}%`;

// A label is placed at a point given as fractions of the map's width and height.
// Its own anchor slides from its left edge to its right edge as that point moves
// across the map, which keeps the label inside the map at both ends.
const labelPosition = (x, y) => ({
  left: percent(x),
  top: percent(y),
  shift: `-${percent(x)}`,
});

function CountryLabel({ name, destination, children }) {
  return (
    <>
      <p className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-neutral-900 dark:text-white">
        {destination && (
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
        )}
        {name}
      </p>
      {destination ? (
        <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
          {summariseCities(destination.cities) || 'Visited'}
        </p>
      ) : (
        <p className="mt-0.5 text-xs text-neutral-500">Not visited yet</p>
      )}
      {children}
    </>
  );
}

// The map itself is plain, prerendered SVG: every country is a <path> projected at
// build time (see lib/travel-map.js). Visited countries are links to their card in
// the destination list, so they also work with a keyboard and without JavaScript.
//
// Pointing at a country shows a label that follows the pointer. Clicking a visited
// country selects it, which pins a label to it with a link to its card.
export default function TravelMap({
  map,
  destinations,
  selectedCode,
  highlightedCode,
  onSelect,
  onReveal,
}) {
  const { view, shapes, graticule } = map;
  const containerRef = useRef(null);
  const [hovered, setHovered] = useState(null);

  // The hover label follows the pointer through motion values, so moving the
  // mouse never re-renders the map.
  const left = useMotionValue('0%');
  const top = useMotionValue('0%');
  const shift = useMotionValue('0%');

  const destinationByCode = useMemo(
    () => new Map(destinations.map((item) => [item.code, item])),
    [destinations]
  );

  const { visited, unvisited } = useMemo(() => {
    const groups = { visited: [], unvisited: [] };

    for (const shape of shapes) {
      const destination = destinationByCode.get(shape.code);
      if (destination) groups.visited.push({ ...shape, destination });
      else groups.unvisited.push(shape);
    }
    return groups;
  }, [shapes, destinationByCode]);

  const anchorPosition = ([x, y]) =>
    labelPosition((x - view.x) / view.width, (y - view.y) / view.height);

  const moveHoverLabel = (position) => {
    left.set(position.left);
    top.set(position.top);
    shift.set(position.shift);
  };

  const moveHoverLabelToPointer = (event) => {
    const bounds = containerRef.current.getBoundingClientRect();
    moveHoverLabel(
      labelPosition(
        (event.clientX - bounds.left) / bounds.width,
        (event.clientY - bounds.top) / bounds.height
      )
    );
  };

  const hover = (element) => {
    const name = element?.dataset.name;
    setHovered((current) => {
      if (!name) return null;
      return current?.name === name
        ? current
        : { name, code: element.dataset.code };
    });
  };

  const countryAt = (event) => event.target.closest('[data-name]');

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    moveHoverLabelToPointer(event);
    hover(countryAt(event));
  };

  const handlePointerLeave = (event) => {
    if (event.pointerType !== 'touch') setHovered(null);
  };

  const handleClick = (event) => {
    const country = countryAt(event);
    const code = country?.dataset.code ?? null;
    const fromKeyboard = event.detail === 0;

    if (code) event.preventDefault();

    if (fromKeyboard) {
      if (code) onReveal(code);
      return;
    }

    // Touch has no hover, so a tap shows the label as well. Tapping the sea or
    // anywhere outside the map hides it again.
    moveHoverLabelToPointer(event);
    hover(country);
    onSelect(code === selectedCode ? null : code);
  };

  const handleFocus = (event) => {
    const country = countryAt(event);
    if (!country?.matches(':focus-visible')) return;

    moveHoverLabel(
      anchorPosition(destinationByCode.get(country.dataset.code).anchor)
    );
    hover(country);
  };

  useEffect(() => {
    if (!hovered) return;

    const hideWhenOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) setHovered(null);
    };
    document.addEventListener('pointerdown', hideWhenOutside);
    return () => document.removeEventListener('pointerdown', hideWhenOutside);
  }, [hovered]);

  useEffect(() => {
    if (!selectedCode) return;

    const deselectOnEscape = (event) => {
      if (event.key === 'Escape') onSelect(null);
    };
    document.addEventListener('keydown', deselectOnEscape);
    return () => document.removeEventListener('keydown', deselectOnEscape);
  }, [selectedCode, onSelect]);

  const selected = destinationByCode.get(selectedCode);
  const pinned = selected?.anchor ? anchorPosition(selected.anchor) : null;
  const showHoverLabel = hovered && !(pinned && hovered.code === selectedCode);

  return (
    <div ref={containerRef} className="relative">
      <svg
        viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
        role="group"
        aria-label="World map. Visited countries are highlighted and link to their entry in the destination list."
        className="block h-auto w-full touch-manipulation select-none"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        onFocus={handleFocus}
        onBlur={() => setHovered(null)}
      >
        <path
          d={graticule}
          aria-hidden="true"
          className="pointer-events-none fill-none stroke-neutral-200 stroke-[0.5] [vector-effect:non-scaling-stroke] dark:stroke-neutral-800/70"
        />

        <g
          aria-hidden="true"
          className="fill-neutral-200 stroke-neutral-50 stroke-[0.5] dark:fill-neutral-800 dark:stroke-neutral-950 [&>path:hover]:fill-neutral-300 dark:[&>path:hover]:fill-neutral-700 [&>path]:transition-colors [&>path]:duration-300 [&>path]:[vector-effect:non-scaling-stroke]"
        >
          {unvisited.map((shape) => (
            <path
              key={shape.code ?? shape.name}
              d={shape.d}
              data-name={shape.name}
            />
          ))}
        </g>

        <g className="motion-safe:animate-[fadeIn_1.2s_ease-out] dark:drop-shadow-[0_0_10px_rgba(16,185,129,0.35)]">
          {visited.map(({ code, d, destination }) => {
            const active = code === selectedCode || code === highlightedCode;
            const cities = summariseCities(destination.cities);

            return (
              <a
                key={code}
                href={`#${destinationId(code)}`}
                aria-label={
                  cities
                    ? `${destination.name}, visited: ${cities}`
                    : `${destination.name}, visited`
                }
                data-name={destination.name}
                data-code={code}
                className={cn(
                  'group cursor-pointer outline-none transition-colors duration-300 [&>*]:[vector-effect:non-scaling-stroke]',
                  'stroke-neutral-50 dark:stroke-neutral-950',
                  'focus-visible:stroke-neutral-900 dark:focus-visible:stroke-white',
                  active
                    ? 'fill-emerald-600 dark:fill-emerald-300'
                    : 'fill-emerald-500 hover:fill-emerald-600 dark:hover:fill-emerald-400'
                )}
              >
                <path
                  d={d}
                  className="stroke-[0.5] group-focus-visible:stroke-[2]"
                />
                {destination.marker && (
                  <circle
                    cx={destination.anchor[0]}
                    cy={destination.anchor[1]}
                    r={11}
                    className="fill-emerald-500/25 stroke-emerald-500 stroke-[1.5] group-focus-visible:stroke-neutral-900 dark:group-focus-visible:stroke-white"
                  />
                )}
              </a>
            );
          })}
        </g>
      </svg>

      {/* Both labels are visual extras: the same information is in the links above
          and in the destination list, so they are hidden from assistive technology. */}
      <AnimatePresence>
        {pinned && (
          <motion.div
            key={selectedCode}
            aria-hidden="true"
            style={{
              left: pinned.left,
              top: pinned.top,
              x: pinned.shift,
              y: '-100%',
            }}
            {...FADE}
            className={LABEL_CLASSES}
          >
            <CountryLabel name={selected.name} destination={selected}>
              <a
                href={`#${destinationId(selectedCode)}`}
                tabIndex={-1}
                onClick={(event) => {
                  event.preventDefault();
                  onReveal(selectedCode);
                }}
                className="mt-2 inline-block text-xs font-medium text-green-600 hover:underline dark:text-green-400"
              >
                View details ↓
              </a>
            </CountryLabel>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showHoverLabel && (
          <motion.div
            aria-hidden="true"
            style={{ left, top, x: shift, y: '-100%' }}
            {...FADE}
            className={cn(LABEL_CLASSES, 'pointer-events-none z-20')}
          >
            <CountryLabel
              name={hovered.name}
              destination={destinationByCode.get(hovered.code)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
