import React, { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Link from 'next/link';
import ComponentIndex from '@/components/lab/ComponentIndex';
import { siteConfig } from '@/data/config/site';
import { homelabGraph } from '@/lib/homelab-graph';

const PAGE_TITLE = `Homelab | ${siteConfig.title}`;
const PAGE_DESCRIPTION =
  'An interactive high-level design of my homelab: three Intel NUCs running VMware ESXi and a K3s Kubernetes cluster, behind Cloudflare, with Rancher, Grafana, Prometheus and InfluxDB.';

// Same outer size as the diagram, so nothing moves when it replaces this.
function DiagramPlaceholder() {
  return (
    <div className="flex h-[85vh] min-h-[560px] items-center justify-center rounded-2xl border border-neutral-800 bg-[#0b0b0c] text-sm text-neutral-500">
      Loading diagram…
    </div>
  );
}

// The diagram needs the browser (it measures itself and handles pointer input),
// so it is loaded after the page's text, which is rendered on the server.
const HomelabExplorer = dynamic(
  () => import('@/components/lab/HomelabExplorer'),
  {
    ssr: false,
    loading: DiagramPlaceholder,
  }
);

export default function LabPage() {
  const diagramRef = useRef(null);
  const [locateRequest, setLocateRequest] = useState(null);

  const showInDiagram = (id) => {
    // A new object every time, so asking for the same component twice works.
    setLocateRequest({ id });

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    diagramRef.current?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="w-full bg-white dark:bg-neutral-950 min-h-screen pt-24">
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="canonical" href={`${siteConfig.url}/lab`} />
      </Head>

      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-20">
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
        <div className="mb-10 motion-safe:animate-[fadeInUp_0.6s_ease-out]">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent w-fit mb-4">
            <h1 className="text-4xl md:text-5xl font-bold">Homelab</h1>
          </div>
          <p className="max-w-2xl text-neutral-600 dark:text-neutral-400 text-base md:text-lg leading-relaxed">
            A high-level design of the infrastructure I run at home, from the
            Cloudflare edge down to the hardware. Explore the diagram and select
            a component to see what it is and what it connects to.
          </p>

          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            {homelabGraph.stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-row-reverse items-baseline gap-2"
              >
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {stat.label}
                </dt>
                <dd className="text-xl md:text-2xl font-bold tabular-nums text-black dark:text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Diagram */}
        <div
          ref={diagramRef}
          className="scroll-mt-24 motion-safe:animate-[fadeIn_0.8s_ease-out]"
        >
          <HomelabExplorer graph={homelabGraph} locateRequest={locateRequest} />
        </div>

        {/* Component reference */}
        <section aria-labelledby="components-heading" className="mt-16">
          <h2
            id="components-heading"
            className="text-3xl font-bold text-black dark:text-white mb-2"
          >
            Components by layer
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-8 max-w-2xl">
            Everything in the diagram as a list. Open a component for its
            details, or jump to it in the diagram.
          </p>
          <ComponentIndex graph={homelabGraph} onLocate={showInDiagram} />
        </section>
      </div>
    </div>
  );
}
