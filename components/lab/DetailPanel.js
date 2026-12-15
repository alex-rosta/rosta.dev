import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowsHorizontal,
  IconX,
} from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { accentOf, iconOf } from './theme';

// How a connection reads from the selected component's side.
const ROLES = {
  out: { Icon: IconArrowRight, text: 'to' },
  in: { Icon: IconArrowLeft, text: 'from' },
  peer: { Icon: IconArrowsHorizontal, text: 'with' },
};

function Connections({ graph, component, onSelect }) {
  const nameOf = (id) => graph.components.find((item) => item.id === id).name;

  const groups = graph.connectionTypes
    .map((type) => ({
      type,
      links: component.links.filter((link) => link.connection.type === type.id),
    }))
    .filter((group) => group.links.length > 0);

  return (
    <div className="space-y-4">
      {groups.map(({ type, links }) => (
        <div key={type.id}>
          <h4
            className={cn(
              'mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider',
              accentOf(type.accent).text
            )}
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                accentOf(type.accent).dot
              )}
            />
            {type.label}
          </h4>
          <ul className="space-y-1">
            {links.map(({ connection, other, role }) => {
              const { Icon, text } = ROLES[role];
              return (
                <li key={connection.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(other)}
                    className="group flex w-full items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900/60 px-2.5 py-2 text-left text-sm transition-colors hover:border-neutral-600 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0 text-neutral-500"
                      aria-hidden="true"
                    />
                    <span className="sr-only">{text}</span>
                    <span className="min-w-0 flex-1 truncate font-medium text-neutral-100 group-hover:text-white">
                      {nameOf(other)}
                    </span>
                    <span className="shrink-0 text-xs text-neutral-500">
                      {connection.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

// Details of the selected component: what it is, its facts, and what it is
// connected to. A side panel on wide screens, a bottom sheet on narrow ones.
// The ref points at the heading so focus can be moved into the panel.
const DetailPanel = forwardRef(function DetailPanel(
  { graph, component, onSelect, onClose },
  headingRef
) {
  const accent = accentOf(component.accent);
  const Icon = iconOf(component.icon);

  return (
    <motion.aside
      aria-label="Component details"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="absolute inset-x-0 bottom-0 z-20 flex max-h-[62%] flex-col overflow-hidden rounded-t-2xl border border-neutral-800 bg-neutral-950/95 shadow-2xl shadow-black/60 backdrop-blur md:inset-x-auto md:bottom-3 md:right-3 md:top-3 md:max-h-none md:w-[340px] md:rounded-xl"
    >
      <div className="flex items-start gap-3 border-b border-neutral-800 p-4">
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
            accent.tile
          )}
        >
          <Icon className="h-5 w-5" stroke={1.6} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3
            ref={headingRef}
            tabIndex={-1}
            className="text-base font-semibold leading-snug text-white outline-none"
          >
            {component.name}
          </h3>
          <p className="mt-0.5 text-xs text-neutral-400">
            <span className={accent.text}>{component.categoryLabel}</span>
            {component.layerTitle !== component.categoryLabel && (
              <>
                <span className="mx-1.5 text-neutral-600">·</span>
                {component.layerTitle}
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close details"
          onClick={onClose}
          className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <IconX className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Keyed so the content fades in again when another component is selected. */}
      <motion.div
        key={component.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="space-y-5 overflow-y-auto p-4 [scrollbar-color:#404040_transparent] [scrollbar-width:thin]"
      >
        <p className="text-sm leading-relaxed text-neutral-300">
          {component.summary}
        </p>

        <dl className="divide-y divide-neutral-800/80 rounded-lg border border-neutral-800 text-sm">
          {component.facts.map((fact) => (
            <div key={fact.label} className="flex gap-3 px-3 py-2">
              <dt className="w-[38%] shrink-0 text-neutral-500">
                {fact.label}
              </dt>
              <dd className="min-w-0 flex-1 text-neutral-100">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <Connections graph={graph} component={component} onSelect={onSelect} />
      </motion.div>
    </motion.aside>
  );
});

export default DetailPanel;
