// Turns the homelab description in data/content/lab.js into what the /lab page
// draws: positions for every component, a box for every layer, a route for every
// connection, and lookups for "what is connected to what".
//
// Nothing here knows about React or React Flow, and nothing here contains
// infrastructure facts. Those live in the data file.

import { homelab } from '@/data/content/lab';

// Sizes are in diagram units, which are pixels at 100% zoom.
export const NODE_WIDTH = 204;
export const NODE_HEIGHT = 64;

const COLUMN_PITCH = 252;
const ROW_PITCH = 128;
const LAYER_PADDING = { x: 16, top: 34, bottom: 16 };

const SIDES = ['top', 'right', 'bottom', 'left'];

function fail(message) {
  throw new Error(`data/content/lab.js: ${message}`);
}

function indexById(items, kind) {
  const lookup = new Map();

  for (const item of items) {
    if (!item.id) fail(`a ${kind} has no id.`);
    if (lookup.has(item.id))
      fail(`${kind} id "${item.id}" is used more than once.`);
    lookup.set(item.id, item);
  }
  return lookup;
}

function lookUp(lookup, id, kind, owner) {
  const item = lookup.get(id);
  if (!item) {
    fail(
      `${owner} refers to ${kind} "${id}", which does not exist. ` +
        `Known ${kind}s: ${[...lookup.keys()].join(', ')}.`
    );
  }
  return item;
}

// Lines leave and enter components on the sides that face each other: sideways
// for components in (roughly) the same row, otherwise top to bottom.
function facingSides(from, to) {
  const dx = to.position.x - from.position.x;
  const dy = to.position.y - from.position.y;

  if (Math.abs(dy) < ROW_PITCH * 0.75) {
    return dx >= 0 ? ['right', 'left'] : ['left', 'right'];
  }
  return dy > 0 ? ['bottom', 'top'] : ['top', 'bottom'];
}

export function buildHomelabGraph(data = homelab) {
  const layerById = indexById(data.layers, 'layer');
  const categoryById = indexById(data.categories, 'category');
  const typeById = indexById(data.connectionTypes, 'connection type');
  const flowById = indexById(data.flows, 'flow');
  indexById(data.components, 'component');

  const cells = new Map();

  const components = data.components.map((component) => {
    const owner = `component "${component.id}"`;
    const layer = lookUp(layerById, component.layer, 'layer', owner);
    const category = lookUp(
      categoryById,
      component.category,
      'category',
      owner
    );

    if (!Array.isArray(component.grid) || component.grid.length !== 2) {
      fail(`${owner} needs a grid position such as [1, 2].`);
    }
    const cell = component.grid.join(',');
    if (cells.has(cell)) {
      fail(
        `${owner} and component "${cells.get(cell)}" are both at grid [${cell}].`
      );
    }
    cells.set(cell, component.id);

    const [column, row] = component.grid;

    return {
      ...component,
      name: component.name ?? component.title,
      icon: component.icon ?? category.icon,
      accent: category.accent,
      categoryLabel: category.label,
      layerTitle: layer.title,
      position: { x: column * COLUMN_PITCH, y: row * ROW_PITCH },
      links: [],
    };
  });

  const componentById = new Map(components.map((item) => [item.id, item]));

  const connections = data.connections.map((connection) => {
    const id = `${connection.from}->${connection.to}`;
    const owner = `connection "${id}"`;
    const from = lookUp(componentById, connection.from, 'component', owner);
    const to = lookUp(componentById, connection.to, 'component', owner);
    const type = lookUp(typeById, connection.type, 'connection type', owner);
    const flowIds = connection.flows ?? [];

    flowIds.forEach((flowId) => lookUp(flowById, flowId, 'flow', owner));
    if (from === to) fail(`${owner} connects a component to itself.`);

    const [sourceSide, targetSide] = connection.sides ?? facingSides(from, to);
    if (!SIDES.includes(sourceSide) || !SIDES.includes(targetSide)) {
      fail(`${owner} has invalid sides. Use ${SIDES.join(', ')}.`);
    }

    const resolved = {
      id,
      from: from.id,
      to: to.id,
      label: connection.label,
      flows: flowIds,
      sourceSide,
      targetSide,
      type: type.id,
      typeLabel: type.label,
      directed: type.directed,
      accent: type.accent,
      line: type.line,
      animated: Boolean(type.animated),
    };

    // Each component keeps a list of its connections as seen from its own side,
    // which is what the detail panel and the component reference print.
    const role = (own) => (type.directed ? own : 'peer');
    from.links.push({ connection: resolved, other: to.id, role: role('out') });
    to.links.push({ connection: resolved, other: from.id, role: role('in') });

    return resolved;
  });

  if (new Set(connections.map((item) => item.id)).size !== connections.length) {
    fail('two connections have the same from and to.');
  }

  const layers = data.layers.map((layer, index) => {
    const members = components.filter((item) => item.layer === layer.id);
    if (members.length === 0) fail(`layer "${layer.id}" has no components.`);

    let left = Math.min(...members.map((item) => item.position.x));
    let right = Math.max(...members.map((item) => item.position.x));
    const top = Math.min(...members.map((item) => item.position.y));
    const bottom = Math.max(...members.map((item) => item.position.y));

    if (layer.columns) {
      left = Math.min(left, layer.columns[0] * COLUMN_PITCH);
      right = Math.max(right, layer.columns[1] * COLUMN_PITCH);
    }

    return {
      ...layer,
      number: index + 1,
      componentIds: members.map((item) => item.id),
      bounds: {
        x: left - LAYER_PADDING.x,
        y: top - LAYER_PADDING.top,
        width: right - left + NODE_WIDTH + LAYER_PADDING.x * 2,
        height:
          bottom - top + NODE_HEIGHT + LAYER_PADDING.top + LAYER_PADDING.bottom,
      },
    };
  });

  const flows = data.flows.map((flow) => {
    const members = connections.filter((item) => item.flows.includes(flow.id));
    if (members.length === 0) fail(`flow "${flow.id}" has no connections.`);

    return {
      ...flow,
      connectionIds: members.map((item) => item.id),
      componentIds: [
        ...new Set(members.flatMap((item) => [item.from, item.to])),
      ],
    };
  });

  return {
    layers,
    categories: data.categories,
    connectionTypes: data.connectionTypes,
    flows,
    components,
    connections,
    stats: data.stats,
  };
}

// What to emphasise: the selected component and everything directly connected to
// it, or otherwise the active flow. Returns null when nothing is emphasised;
// anything not in the returned sets should be dimmed.
export function getEmphasis(graph, { selectedId, flowId }) {
  const selected = graph.components.find((item) => item.id === selectedId);

  if (selected) {
    return {
      components: new Set([
        selected.id,
        ...selected.links.map((link) => link.other),
      ]),
      connections: new Set(selected.links.map((link) => link.connection.id)),
    };
  }

  const flow = graph.flows.find((item) => item.id === flowId);

  if (flow) {
    return {
      components: new Set(flow.componentIds),
      connections: new Set(flow.connectionIds),
    };
  }

  return null;
}

// Components matching every word of the query, best matches first: a hit in the
// name counts for more than a hit somewhere in the details.
export function searchComponents(graph, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  return graph.components
    .map((component) => {
      const name = `${component.name} ${component.title}`.toLowerCase();
      const details = [
        component.subtitle,
        component.layerTitle,
        component.categoryLabel,
        component.summary,
        ...component.facts.flatMap((fact) => [fact.label, fact.value]),
      ]
        .join(' ')
        .toLowerCase();

      let score = 0;
      for (const word of words) {
        if (name.includes(word)) score += 2;
        else if (details.includes(word)) score += 1;
        else return null;
      }
      return { component, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((match) => match.component);
}

export const homelabGraph = buildHomelabGraph();
