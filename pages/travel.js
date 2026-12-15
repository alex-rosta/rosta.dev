import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import TravelMap, { destinationId } from '@/components/TravelMap';
import { siteConfig } from '@/data/config/site';
import { cn } from '@/lib/utils';

const PAGE_TITLE = `Travel | ${siteConfig.title}`;

export async function getStaticProps() {
  // Loaded here rather than at the top of the file so the map libraries and data
  // are only ever used while building the page.
  const { buildTravelPage } = await import('@/lib/travel-map');
  return { props: buildTravelPage() };
}

const plural = (count, singular, pluralForm) =>
  `${count} ${count === 1 ? singular : pluralForm}`;

export default function TravelPage({
  usingExampleData,
  stats,
  destinations,
  map,
}) {
  const [selectedCode, setSelectedCode] = useState(null);
  const [highlightedCode, setHighlightedCode] = useState(null);

  const description = `An interactive world map of the places ${siteConfig.author} has visited: ${plural(stats.countries, 'country', 'countries')} and ${plural(stats.cities, 'city', 'cities')} across ${plural(stats.continents, 'continent', 'continents')}.`;

  const statItems = [
    { label: 'Countries visited', value: stats.countries },
    { label: 'Cities visited', value: stats.cities },
    { label: 'Continents explored', value: stats.continents },
  ];

  // Scrolls to a destination's card and moves focus there, for the "View details"
  // link on the map and for keyboard users activating a country.
  const revealDestination = (code) => {
    setSelectedCode(code);

    const card = document.getElementById(destinationId(code));
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    card?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'center',
    });
    card?.focus({ preventScroll: true });
  };

  return (
    <div className="w-full bg-white dark:bg-neutral-950 min-h-screen pt-24">
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${siteConfig.url}/travel`} />
        {usingExampleData && <meta name="robots" content="noindex" />}
      </Head>

      <div className="max-w-6xl mx-auto px-4 md:px-8 pb-20">
        {/* Back Button */}
        <div className="py-8">
          <Link
            href="/"
            className="text-green-600 dark:text-green-400 hover:underline text-sm font-medium inline-flex items-center gap-1"
          >
            ← Back to home
          </Link>
        </div>

        {/* Header and statistics */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between mb-10 motion-safe:animate-[fadeInUp_0.6s_ease-out]">
          <div className="max-w-xl">
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent w-fit mb-4">
              <h1 className="text-4xl md:text-5xl font-bold">Travel</h1>
            </div>
            <p className="text-neutral-600 dark:text-neutral-400 text-base md:text-lg leading-relaxed">
              The places I&apos;ve been so far. Serves as a reminder how much of the world I&apos;ve explored and what&apos;s still left to see.
            </p>
          </div>

          <dl className="grid grid-cols-3 divide-x divide-neutral-200 dark:divide-neutral-800">
            {statItems.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col-reverse px-4 first:pl-0 sm:px-8 lg:last:pr-0"
              >
                <dt className="mt-1 text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {stat.label}
                </dt>
                <dd className="text-4xl md:text-5xl font-bold tabular-nums text-black dark:text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Map */}
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 dark:bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.07),transparent_65%)] p-3 sm:p-6 md:p-8 motion-safe:animate-[fadeInUp_0.6s_ease-out_0.15s_backwards]">
          <TravelMap
            map={map}
            destinations={destinations}
            selectedCode={selectedCode}
            highlightedCode={highlightedCode}
            onSelect={setSelectedCode}
            onReveal={revealDestination}
          />
          <div className="mt-4 flex items-center gap-6 text-xs font-medium text-neutral-600 dark:text-neutral-400">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Visited
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
              Not visited yet
            </span>
          </div>
        </div>

        {/* Destinations */}
        {destinations.length > 0 && (
          <section aria-labelledby="destinations-heading" className="mt-16">
            <h2
              id="destinations-heading"
              className="text-3xl font-bold text-black dark:text-white mb-8"
            >
              Destinations
            </h2>

            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.map((destination) => (
                <li
                  key={destination.code}
                  id={destinationId(destination.code)}
                  tabIndex={-1}
                  onMouseEnter={() => setHighlightedCode(destination.code)}
                  onMouseLeave={() => setHighlightedCode(null)}
                  className={cn(
                    'scroll-mt-28 scroll-mb-6 outline-none rounded-xl p-6 border bg-neutral-50 dark:bg-neutral-900 hover:shadow-lg hover:shadow-green-500/10 transition-all duration-300',
                    destination.code === selectedCode
                      ? 'border-emerald-500 shadow-lg shadow-green-500/10'
                      : 'border-neutral-200 dark:border-neutral-800 target:border-emerald-500'
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-black dark:text-white">
                        {destination.name}
                      </h3>
                      <p className="text-green-600 dark:text-green-400 text-sm font-semibold mt-1">
                        {destination.continent}
                      </p>
                    </div>
                    {destination.dates && (
                      <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-800 px-3 py-1 rounded-full whitespace-nowrap">
                        {destination.dates}
                      </span>
                    )}
                  </div>

                  {destination.description && (
                    <p className="text-neutral-700 dark:text-neutral-300 text-sm leading-relaxed mt-4">
                      {destination.description}
                    </p>
                  )}

                  {destination.cities.length > 0 && (
                    <ul className="mt-5 pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
                      {destination.cities.map((city, index) => (
                        <li key={`${city.name}-${index}`}>
                          <div className="flex items-baseline justify-between gap-4 text-sm">
                            <span className="font-medium text-neutral-800 dark:text-neutral-200">
                              {city.name}
                            </span>
                            {city.date && (
                              <span className="text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                                {city.date}
                              </span>
                            )}
                          </div>
                          {city.description && (
                            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed mt-0.5">
                              {city.description}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
