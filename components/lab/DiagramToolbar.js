import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  IconArrowsMaximize,
  IconArrowsMinimize,
  IconChevronDown,
  IconFocusCentered,
  IconMinus,
  IconPlus,
  IconSearch,
  IconStack2,
} from '@tabler/icons-react';
import { searchComponents } from '@/lib/homelab-graph';
import { cn } from '@/lib/utils';
import { accentOf, iconOf } from './theme';

const MAX_RESULTS = 6;

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70';

const BUTTON = cn(
  'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 px-3 text-xs font-medium text-neutral-300 transition-colors hover:border-neutral-600 hover:text-white',
  FOCUS_RING
);

const PRESSED =
  'border-emerald-400/60 bg-emerald-400/10 text-emerald-200 hover:border-emerald-400 hover:text-emerald-100';

// Search box with a list of matching components. Arrow keys move through the
// list, Enter picks, Escape closes.
function ComponentSearch({ graph, onPick }) {
  const listId = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(
    () => searchComponents(graph, query).slice(0, MAX_RESULTS),
    [graph, query]
  );
  const showList = open && query.trim() !== '';
  const optionId = (index) => `${listId}-option-${index}`;

  const pick = (component) => {
    onPick(component.id);
    setQuery('');
    setOpen(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setOpen(true);
      setActiveIndex(
        (index) => (index + step + results.length) % results.length
      );
    } else if (event.key === 'Enter' && showList && results[activeIndex]) {
      event.preventDefault();
      pick(results[activeIndex]);
    } else if (event.key === 'Escape' && (showList || query)) {
      // Keep this Escape from also closing the detail panel or fullscreen.
      event.stopPropagation();
      setQuery('');
      setOpen(false);
    }
  };

  return (
    <div className="relative min-w-0 flex-1 basis-full sm:flex-none sm:basis-60">
      <IconSearch
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
        aria-hidden="true"
      />
      <input
        type="text"
        role="combobox"
        aria-label="Search components"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          showList && results[activeIndex] ? optionId(activeIndex) : undefined
        }
        autoComplete="off"
        spellCheck={false}
        placeholder="Search components"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className={cn(
          'h-9 w-full rounded-lg border border-neutral-800 bg-neutral-900 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 transition-colors hover:border-neutral-600 focus:border-neutral-500',
          FOCUS_RING
        )}
      />

      <ul
        id={listId}
        role="listbox"
        aria-label="Matching components"
        hidden={!showList}
        className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-lg border border-neutral-700 bg-neutral-900 py-1 shadow-2xl shadow-black/60"
      >
        {results.map((component, index) => {
          const Icon = iconOf(component.icon);
          return (
            <li
              key={component.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              // Keep focus in the input so the click is not preceded by a blur.
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => pick(component)}
              className={cn(
                'flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm',
                index === activeIndex
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-300'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0',
                  accentOf(component.accent).text
                )}
                stroke={1.6}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate">{component.name}</span>
              <span className="shrink-0 text-xs text-neutral-500">
                {component.layerTitle}
              </span>
            </li>
          );
        })}
        {results.length === 0 && (
          <li
            role="option"
            aria-selected={false}
            aria-disabled="true"
            className="px-3 py-2 text-sm text-neutral-500"
          >
            No components match
          </li>
        )}
      </ul>
    </div>
  );
}

// Menu of checkboxes for showing and hiding layers.
function LayerMenu({ graph, hiddenLayers, onToggleLayer }) {
  const menuId = useId();
  const containerRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const closeWhenOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeWhenOutside);
    return () => document.removeEventListener('pointerdown', closeWhenOutside);
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className={cn(BUTTON, hiddenLayers.size > 0 && PRESSED)}
      >
        <IconStack2 className="h-4 w-4" stroke={1.6} aria-hidden="true" />
        Layers
        {hiddenLayers.size > 0 && (
          <span className="tabular-nums">
            {graph.layers.length - hiddenLayers.size}/{graph.layers.length}
          </span>
        )}
        <IconChevronDown
          className={cn(
            'h-3.5 w-3.5 transition-transform',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>

      <fieldset
        id={menuId}
        hidden={!open}
        className="absolute right-0 top-full z-30 mt-1.5 w-64 rounded-lg border border-neutral-700 bg-neutral-900 p-2 shadow-2xl shadow-black/60"
      >
        <legend className="sr-only">Visible layers</legend>
        {graph.layers.map((layer) => (
          <label
            key={layer.id}
            className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-neutral-200 hover:bg-neutral-800"
          >
            <input
              type="checkbox"
              checked={!hiddenLayers.has(layer.id)}
              onChange={() => onToggleLayer(layer.id)}
              className="h-4 w-4 rounded accent-emerald-500"
            />
            <span className="tabular-nums text-xs text-neutral-500">
              {String(layer.number).padStart(2, '0')}
            </span>
            {layer.title}
          </label>
        ))}
      </fieldset>
    </div>
  );
}

function IconButton({ label, onClick, pressed, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(BUTTON, 'w-9 px-0')}
    >
      {children}
    </button>
  );
}

// The bar above the diagram: find a component, highlight a flow, choose which
// layers are visible, and control the view.
export default function DiagramToolbar({
  graph,
  flowId,
  onFlowChange,
  hiddenLayers,
  onToggleLayer,
  onPick,
  onZoomIn,
  onZoomOut,
  onResetView,
  expanded,
  onToggleExpanded,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-neutral-800 px-3 py-2.5">
      <ComponentSearch graph={graph} onPick={onPick} />

      <div
        role="group"
        aria-label="Highlight a flow"
        className="no-visible-scrollbar -mx-1 flex min-w-0 flex-1 basis-full items-center gap-1.5 overflow-x-auto px-1 py-0.5 lg:basis-0"
      >
        {graph.flows.map((flow) => (
          <button
            key={flow.id}
            type="button"
            aria-pressed={flow.id === flowId}
            onClick={() => onFlowChange(flow.id === flowId ? null : flow.id)}
            className={cn(
              BUTTON,
              'rounded-full',
              flow.id === flowId && PRESSED
            )}
          >
            {flow.title}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5">
        <LayerMenu
          graph={graph}
          hiddenLayers={hiddenLayers}
          onToggleLayer={onToggleLayer}
        />
        <IconButton label="Zoom out" onClick={onZoomOut}>
          <IconMinus className="h-4 w-4" aria-hidden="true" />
        </IconButton>
        <IconButton label="Zoom in" onClick={onZoomIn}>
          <IconPlus className="h-4 w-4" aria-hidden="true" />
        </IconButton>
        <IconButton label="Reset view" onClick={onResetView}>
          <IconFocusCentered className="h-4 w-4" aria-hidden="true" />
        </IconButton>
        <IconButton
          label={expanded ? 'Exit fullscreen' : 'Fullscreen'}
          pressed={expanded}
          onClick={onToggleExpanded}
        >
          {expanded ? (
            <IconArrowsMinimize className="h-4 w-4" aria-hidden="true" />
          ) : (
            <IconArrowsMaximize className="h-4 w-4" aria-hidden="true" />
          )}
        </IconButton>
      </div>
    </div>
  );
}
