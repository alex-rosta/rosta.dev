// Visual vocabulary for the homelab diagram: the accents, icons and line styles
// that data/content/lab.js refers to by name.
//
// Tailwind only generates classes it can find written out in full, so every
// accent lists its classes literally instead of building them from the name.

import {
  IconArrowsExchange,
  IconBrandCloudflare,
  IconBrandGithub,
  IconBrandUbuntu,
  IconChartAreaLine,
  IconContainer,
  IconCpu,
  IconDatabase,
  IconDoorEnter,
  IconFingerprint,
  IconFlame,
  IconLayoutDashboard,
  IconServer2,
  IconServerCog,
  IconShieldLock,
  IconStack2,
  IconSteeringWheel,
  IconWorld,
  IconWorldWww,
} from '@tabler/icons-react';

export const ACCENTS = {
  cyan: {
    hex: '#22d3ee',
    text: 'text-cyan-300',
    tile: 'bg-cyan-400/10 text-cyan-300 ring-cyan-400/20',
    dot: 'bg-cyan-400',
    related: 'border-cyan-400/50',
    selected:
      'border-cyan-300 shadow-[0_0_0_1px_rgba(34,211,238,0.5),0_0_32px_-6px_rgba(34,211,238,0.7)]',
    hover: 'hover:border-cyan-400/60',
  },
  rose: {
    hex: '#fb7185',
    text: 'text-rose-300',
    tile: 'bg-rose-400/10 text-rose-300 ring-rose-400/20',
    dot: 'bg-rose-400',
    related: 'border-rose-400/50',
    selected:
      'border-rose-300 shadow-[0_0_0_1px_rgba(251,113,133,0.5),0_0_32px_-6px_rgba(251,113,133,0.7)]',
    hover: 'hover:border-rose-400/60',
  },
  amber: {
    hex: '#fbbf24',
    text: 'text-amber-300',
    tile: 'bg-amber-400/10 text-amber-300 ring-amber-400/20',
    dot: 'bg-amber-400',
    related: 'border-amber-400/50',
    selected:
      'border-amber-300 shadow-[0_0_0_1px_rgba(251,191,36,0.5),0_0_32px_-6px_rgba(251,191,36,0.7)]',
    hover: 'hover:border-amber-400/60',
  },
  violet: {
    hex: '#a78bfa',
    text: 'text-violet-300',
    tile: 'bg-violet-400/10 text-violet-300 ring-violet-400/20',
    dot: 'bg-violet-400',
    related: 'border-violet-400/50',
    selected:
      'border-violet-300 shadow-[0_0_0_1px_rgba(167,139,250,0.5),0_0_32px_-6px_rgba(167,139,250,0.7)]',
    hover: 'hover:border-violet-400/60',
  },
  blue: {
    hex: '#60a5fa',
    text: 'text-blue-300',
    tile: 'bg-blue-400/10 text-blue-300 ring-blue-400/20',
    dot: 'bg-blue-400',
    related: 'border-blue-400/50',
    selected:
      'border-blue-300 shadow-[0_0_0_1px_rgba(96,165,250,0.5),0_0_32px_-6px_rgba(96,165,250,0.7)]',
    hover: 'hover:border-blue-400/60',
  },
  emerald: {
    hex: '#34d399',
    text: 'text-emerald-300',
    tile: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/20',
    dot: 'bg-emerald-400',
    related: 'border-emerald-400/50',
    selected:
      'border-emerald-300 shadow-[0_0_0_1px_rgba(52,211,153,0.5),0_0_32px_-6px_rgba(52,211,153,0.7)]',
    hover: 'hover:border-emerald-400/60',
  },
  neutral: {
    hex: '#a3a3a3',
    text: 'text-neutral-300',
    tile: 'bg-neutral-400/10 text-neutral-300 ring-neutral-400/20',
    dot: 'bg-neutral-400',
    related: 'border-neutral-400/50',
    selected:
      'border-neutral-300 shadow-[0_0_0_1px_rgba(163,163,163,0.5),0_0_32px_-6px_rgba(163,163,163,0.7)]',
    hover: 'hover:border-neutral-400/60',
  },
};

export const ICONS = {
  world: IconWorld,
  dns: IconWorldWww,
  cloudflare: IconBrandCloudflare,
  proxy: IconArrowsExchange,
  shield: IconShieldLock,
  door: IconDoorEnter,
  github: IconBrandGithub,
  fingerprint: IconFingerprint,
  server: IconServer2,
  serverCog: IconServerCog,
  cpu: IconCpu,
  stack: IconStack2,
  kubernetes: IconSteeringWheel,
  ubuntu: IconBrandUbuntu,
  container: IconContainer,
  dashboard: IconLayoutDashboard,
  flame: IconFlame,
  database: IconDatabase,
  chart: IconChartAreaLine,
};

// Dash patterns for the connection line styles. Only 'dashed' and 'dotted' can be
// animated: the dashFlow keyframes in styles/globals.css move by 24 units, which
// is a whole number of repeats for those two patterns.
export const LINES = {
  solid: undefined,
  dashed: '8 4',
  dotted: '1 5',
  dashdot: '10 4 2 4',
};

export function accentOf(name) {
  return ACCENTS[name] ?? ACCENTS.neutral;
}

export function iconOf(name) {
  return ICONS[name] ?? IconServer2;
}
