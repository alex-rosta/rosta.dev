// Travel Content
// Everything shown on the /travel page (map highlights, statistics and the
// destination cards) is generated from this file.
//
// Each country is an object with these fields:
//
//   code         Required. ISO 3166-1 alpha-2 code, e.g. 'SE', 'JP', 'US'.
//                This is what highlights the country on the map. The build fails
//                with a clear message if a code is unknown (it's 'GB', not 'UK').
//   name         Optional. Display name; defaults to the standard English name.
//   dates        Optional. Free text, e.g. '2023' or 'Summer 2019, 2022'.
//   description  Optional. A short note about the trip(s).
//   cities       Optional. Each city is either a plain string ('Kyoto') or an
//                object: { name, date, description } (date and description optional).
//
// The statistics are counted from this list: one per country, one per city, and
// the continents are worked out from the country codes (see lib/country-codes.js).

// ---------------------------------------------------------------------------
// YOUR TRAVELS: add your countries here.
// ---------------------------------------------------------------------------
export const visitedCountries = [
  // {
  //   code: 'SE',
  //   name: 'Sweden',
  //   dates: '2024',
  //   description: 'A short note about the trip.',
  //   cities: [
  //     { name: 'Stockholm', date: 'June 2024', description: 'Optional note.' },
  //     'Gothenburg',
  //   ],
  // },
];

// ---------------------------------------------------------------------------
// EXAMPLE DATA: placeholders, not real trips.
// Only used while `visitedCountries` above is empty, and the page then shows an
// "Example data" notice. Once you have added your own countries these are
// ignored and you can empty this array.
// ---------------------------------------------------------------------------
export const exampleCountries = [
  {
    code: 'AE',
    name: 'United Arab Emirates',
    dates: '2015',
    cities: ['Dubai'],
  },
  {
    code: 'AL',
    name: 'Albania',
    dates: '2024',
    cities: ['Tirana', 'Durrës'],
  },
  {
    code: 'CV',
    name: 'Cape Verde',
    dates: '2025',
    cities: ['Sal'],
  },
  {
    code: 'DK',
    name: 'Denmark',
    dates: '2023',
    cities: ['Copenhagen'],
  },
  {
    code: 'ES',
    name: 'Spain',
    dates: '2022',
    cities: ['Barcelona', 'Lanzarote']
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    dates: '2026',
    cities: ['London'],
  },
  {
    code: 'GR',
    name: 'Greece',
    dates: '2025',
    cities: ['Crete'],
  },
  {
    code: 'HU',
    name: 'Hungary',
    dates: '2017',
    cities: ['Budapest'],
  },
  {
    code: 'LK',
    name: 'Sri Lanka',
    dates: '2025',
    cities: ['Colombo', 'Mirissa'],
  },
  {
    code: 'PL',
    name: 'Poland',
    dates: '2016',
    cities: ['Oswiecim'],
  },
  {
    code: 'PT',
    name: 'Portugal',
    dates: '2026',
    cities: ['Porto'],
  },
  {
    code: 'SE',
    name: 'Sweden',
    dates: '♾️',
    cities: ['All around! (Resident)'],
  }
];
