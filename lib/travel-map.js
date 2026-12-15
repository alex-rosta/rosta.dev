// Builds everything the /travel page needs: the world map as ready-to-render SVG
// paths, the visited destinations and the statistics.
//
// This runs at build time only. It is loaded from getStaticProps in pages/travel.js,
// so d3-geo, topojson-client and the world-atlas data never reach the browser.

import { geoGraticule, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world110m from 'world-atlas/countries-110m.json';
import world50m from 'world-atlas/countries-50m.json';
import { countryCodes } from '@/lib/country-codes';
import { exampleCountries, visitedCountries } from '@/data/content/travel';

// The map is drawn in a 2000-unit wide coordinate system with whole-number
// coordinates, which is precise enough at any screen size and keeps the page small.
const MAP_WIDTH = 2000;
const MAP_PADDING = 12;

// Visited countries whose largest landmass is smaller than this (in map units)
// also get a ring marker, so they stay visible.
const MARKER_BELOW = 16;

// Territories the map data has no ISO numeric code for, keyed by their atlas name.
const UNCODED = {
  Kosovo: { code: 'XK' },
  'N. Cyprus': { name: 'Northern Cyprus' },
};

const codeByNumeric = new Map(
  Object.entries(countryCodes).map(([code, [numeric]]) => [numeric, code])
);

function normaliseDestinations(entries) {
  const seen = new Set();

  return entries.map((entry) => {
    const code = String(entry.code ?? '')
      .trim()
      .toUpperCase();
    const known = countryCodes[code];

    if (!known) {
      throw new Error(
        `data/content/travel.js: unknown country code "${entry.code}". ` +
          'Use an ISO 3166-1 alpha-2 code such as "SE" or "GB" (see lib/country-codes.js).'
      );
    }
    if (seen.has(code)) {
      throw new Error(
        `data/content/travel.js: country code "${code}" is listed more than once.`
      );
    }
    seen.add(code);

    const [, defaultName, continent] = known;

    return {
      code,
      name: entry.name ?? defaultName,
      continent,
      dates: entry.dates ?? null,
      description: entry.description ?? null,
      cities: (entry.cities ?? []).map((city) =>
        typeof city === 'string'
          ? { name: city, date: null, description: null }
          : {
              name: city.name,
              date: city.date ?? null,
              description: city.description ?? null,
            }
      ),
    };
  });
}

function identify(geo) {
  const code = codeByNumeric.get(geo.id) ?? null;
  if (code) return { code, name: countryCodes[code][1] };

  const uncoded = UNCODED[geo.properties.name] ?? {};
  const fallbackCode = uncoded.code ?? null;
  return {
    code: fallbackCode,
    name:
      uncoded.name ??
      (fallbackCode ? countryCodes[fallbackCode][1] : geo.properties.name),
  };
}

// The 110m dataset keeps the page light but leaves out small countries such as
// Malta or Singapore, so those are taken from the more detailed 50m dataset.
function loadCountries() {
  const read = (topology) =>
    feature(topology, topology.objects.countries).features.map((geo) => ({
      geo,
      ...identify(geo),
    }));

  const countries = read(world110m);
  const included = new Set(countries.map((country) => country.code));
  const smallCountries = read(world50m).filter(
    (country) => country.code && !included.has(country.code)
  );

  return [...countries, ...smallCountries];
}

// A country's largest landmass. This is what labels point at and what decides
// whether a marker is needed: measuring the whole country would put France's centre
// in the Atlantic (it includes French Guiana) and make Fiji, which straddles the
// antimeridian, look as wide as the map.
function mainLandmass(geo, path) {
  if (geo.geometry.type !== 'MultiPolygon') return geo.geometry;

  return geo.geometry.coordinates
    .map((coordinates) => ({ type: 'Polygon', coordinates }))
    .reduce((largest, polygon) =>
      path.area(polygon) > path.area(largest) ? polygon : largest
    );
}

export function buildTravelPage() {
  const usingExampleData = visitedCountries.length === 0;
  const destinations = normaliseDestinations(
    usingExampleData ? exampleCountries : visitedCountries
  );
  const visitedCodes = new Set(
    destinations.map((destination) => destination.code)
  );

  // Antarctica takes up a lot of room, so it is only drawn if it has been visited.
  const countries = loadCountries().filter(
    (country) => country.code !== 'AQ' || visitedCodes.has('AQ')
  );

  const outline = {
    type: 'FeatureCollection',
    features: countries.map((country) => country.geo),
  };
  const projection = geoNaturalEarth1().fitWidth(
    MAP_WIDTH - MAP_PADDING * 2,
    outline
  );
  const path = geoPath(projection).digits(0);
  const mapHeight = Math.ceil(path.bounds(outline)[1][1]);

  const shapes = [];
  const placement = new Map();

  for (const { geo, code, name } of countries) {
    const d = path(geo);
    if (!d) continue;

    shapes.push({ code, name, d });

    if (visitedCodes.has(code)) {
      const landmass = mainLandmass(geo, path);
      const [[left, top], [right, bottom]] = path.bounds(landmass);
      placement.set(code, {
        anchor: path.centroid(landmass).map(Math.round),
        marker: Math.max(right - left, bottom - top) < MARKER_BELOW,
      });
    }
  }

  for (const code of visitedCodes) {
    if (!placement.has(code)) {
      console.warn(
        `data/content/travel.js: "${code}" has no shape in the map data, ` +
          'so it is listed and counted but not highlighted on the map.'
      );
    }
  }

  return {
    usingExampleData,
    stats: {
      countries: destinations.length,
      cities: destinations.reduce(
        (total, { cities }) => total + cities.length,
        0
      ),
      continents: new Set(destinations.map(({ continent }) => continent)).size,
    },
    destinations: destinations.map((destination) => ({
      ...destination,
      anchor: null,
      marker: false,
      ...placement.get(destination.code),
    })),
    map: {
      view: {
        x: -MAP_PADDING,
        y: -MAP_PADDING,
        width: MAP_WIDTH,
        height: mapHeight + MAP_PADDING * 2,
      },
      graticule: path(geoGraticule().step([30, 30]).precision(6)()),
      shapes,
    },
  };
}
