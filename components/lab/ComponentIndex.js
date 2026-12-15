import { IconChevronDown } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { accentOf, iconOf } from './theme';

const ROLE_TEXT = { out: 'to', in: 'from', peer: 'with' };

// Every component and connection of the diagram as plain, server-rendered text,
// grouped by layer. It is the diagram's equivalent for search engines, screen
// readers and visitors without JavaScript, and a quick way to jump to a component.
export default function ComponentIndex({ graph, onLocate }) {
  const componentById = new Map(
    graph.components.map((item) => [item.id, item])
  );

  return (
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
      {graph.layers.map((layer) => (
        <section
          key={layer.id}
          aria-labelledby={`layer-${layer.id}`}
          className="rounded-xl border border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <h3
            id={`layer-${layer.id}`}
            className="flex items-baseline gap-2.5 text-lg font-bold text-black dark:text-white"
          >
            <span className="text-xs font-semibold tabular-nums text-green-600 dark:text-green-400">
              {String(layer.number).padStart(2, '0')}
            </span>
            {layer.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            {layer.description}
          </p>

          <div className="mt-4 divide-y divide-neutral-200 border-t border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
            {layer.componentIds.map((id) => {
              const component = componentById.get(id);
              const Icon = iconOf(component.icon);

              return (
                <details key={id} className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 [&::-webkit-details-marker]:hidden">
                    <Icon
                      className="h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400"
                      stroke={1.6}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        {component.name}
                      </span>
                      <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">
                        {component.subtitle}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'h-2 w-2 shrink-0 rounded-full',
                        accentOf(component.accent).dot
                      )}
                      title={component.categoryLabel}
                    />
                    <IconChevronDown
                      className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>

                  <div className="space-y-3 pb-4 pl-7 text-sm">
                    <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">
                      {component.summary}
                    </p>

                    <dl className="space-y-1">
                      {component.facts.map((fact) => (
                        <div key={fact.label} className="flex gap-3">
                          <dt className="w-[40%] shrink-0 text-neutral-500 dark:text-neutral-400">
                            {fact.label}
                          </dt>
                          <dd className="min-w-0 flex-1 text-neutral-800 dark:text-neutral-200">
                            {fact.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <ul className="space-y-1 text-neutral-600 dark:text-neutral-400">
                      {component.links.map(({ connection, other, role }) => (
                        <li key={connection.id}>
                          {connection.typeLabel} · {connection.label},{' '}
                          {ROLE_TEXT[role]}{' '}
                          <span className="text-neutral-800 dark:text-neutral-200">
                            {componentById.get(other).name}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => onLocate(id)}
                      className="text-sm font-medium text-green-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 dark:text-green-400"
                    >
                      Show in diagram ↑
                    </button>
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
