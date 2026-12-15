// Homelab Architecture
// Everything on the /lab page (the diagram, the detail panel, the statistics and
// the component reference) is generated from this file. Nothing about the
// infrastructure is written anywhere else.
//
// HOW TO EXTEND
//
//   Add a component     Add an object to `components` (see the fields below) and
//                       give it a free cell in `grid`.
//   Connect it          Add an object to `connections` with `from`, `to` and `type`.
//   Add a layer         Add an object to `layers`; its box is drawn around whatever
//                       components name it.
//   Add a flow          Add an object to `flows` and list its id in the `flows` of
//                       the connections that belong to it.
//
// The build fails with a message naming the problem if an id is misspelled, used
// twice, or two components share a grid cell.
//
// THE GRID
//
// Components are placed on a coarse grid as [column, row]. Half steps are allowed
// (Grafana sits between two rows). This is the current map:
//
//          col 0          col 1          col 2          col 3          col 4
//   row 0  Internet       DNS / DDNS                                   MFA
//   row 1  Edge security  Reverse proxy                 Ext. access    GitHub OAuth
//   row 2                 Workloads      K3s cluster    Rancher
//   row 3  Master node    Worker node 1  Worker node 2  Prometheus     Grafana (3.5)
//   row 4  vCenter        ESXi cluster                  InfluxDB
//   row 5  NUC 1          NUC 2          NUC 3
//
// KEEP IT PUBLIC
//
// This page is documentation, not monitoring. Do not add IP addresses, hostnames,
// credentials or anything that looks like live status.

// Facts that several components share. Change a number here and it changes in
// every place it is shown, including the statistics.
const HOST = {
  count: 3,
  cpu: 'Intel Core Ultra 5',
  cores: 14,
  memoryGb: 96,
  storageTb: 1,
};

const HYPERVISOR = 'VMware ESXi 8.0';
const VCENTER = 'vCenter 8.0';

const K3S_NODE = {
  os: 'Ubuntu 22.04 LTS',
  cores: 2,
  memoryGb: 8,
};

const K3S_WORKERS = 2;
const K3S_NODES = 1 + K3S_WORKERS;
const PODS = '15–30';

// ---------------------------------------------------------------------------
// Layers
//   id, title, description   Required.
//   columns                  Optional [first, last]. Stretches the layer's box to
//                            these grid columns so neighbouring boxes line up.
// ---------------------------------------------------------------------------
const layers = [
  {
    id: 'edge',
    title: 'Internet & Edge',
    description:
      'How the outside world reaches the homelab: through Cloudflare.',
    columns: [0, 2],
  },
  {
    id: 'physical',
    title: 'Physical Infrastructure',
    description: 'The three Intel NUCs everything else runs on.',
    columns: [0, 2],
  },
  {
    id: 'virtualization',
    title: 'Virtualization',
    description:
      'VMware ESXi on every host, managed as one cluster by vCenter.',
    columns: [0, 2],
  },
  {
    id: 'container',
    title: 'Container Infrastructure',
    description: 'The K3s Kubernetes cluster and the workloads it runs.',
    columns: [0, 2],
  },
  {
    id: 'management',
    title: 'Management & Observability',
    description:
      'The tools used to manage the clusters and see how they are doing.',
  },
  {
    id: 'access',
    title: 'Authentication & Access',
    description:
      'How sign-in works for services that are exposed to the outside.',
  },
];

// ---------------------------------------------------------------------------
// Categories: what kind of thing a component is. Decides its colour and its
// default icon. Available accents and icons are listed in components/lab/theme.js.
// ---------------------------------------------------------------------------
const categories = [
  { id: 'network', label: 'Networking', accent: 'cyan', icon: 'world' },
  { id: 'security', label: 'Security', accent: 'rose', icon: 'shield' },
  { id: 'hardware', label: 'Hardware', accent: 'amber', icon: 'server' },
  {
    id: 'virtualization',
    label: 'Virtualization',
    accent: 'violet',
    icon: 'stack',
  },
  { id: 'kubernetes', label: 'Kubernetes', accent: 'blue', icon: 'kubernetes' },
  {
    id: 'application',
    label: 'Applications',
    accent: 'emerald',
    icon: 'container',
  },
];

// ---------------------------------------------------------------------------
// Connection types: what a line means. None of them is a physical network cable.
//   directed   true draws an arrowhead at the `to` end.
//   line       'solid' | 'dashed' | 'dotted' | 'dashdot'
//   animated   true makes the line move in its direction while highlighted.
// ---------------------------------------------------------------------------
const connectionTypes = [
  {
    id: 'traffic',
    label: 'Traffic flow',
    description: 'Requests travelling in the direction of the arrow.',
    directed: true,
    accent: 'cyan',
    line: 'dashed',
    animated: true,
  },
  {
    id: 'hosting',
    label: 'Runs on',
    description:
      'The component at the start runs on the one the arrow points to.',
    directed: true,
    accent: 'neutral',
    line: 'solid',
  },
  {
    id: 'management',
    label: 'Management',
    description:
      'The component at the start manages the one the arrow points to.',
    directed: true,
    accent: 'violet',
    line: 'dashdot',
  },
  {
    id: 'telemetry',
    label: 'Monitoring data',
    description: 'Metrics travelling in the direction of the arrow.',
    directed: true,
    accent: 'emerald',
    line: 'dotted',
    animated: true,
  },
  {
    id: 'auth',
    label: 'Authentication',
    description:
      'Sign-in is handed to, or secured by, the component the arrow points to.',
    directed: true,
    accent: 'rose',
    line: 'solid',
  },
  {
    id: 'logical',
    label: 'Belongs together',
    description:
      'A logical relationship without a direction, such as cluster membership.',
    directed: false,
    accent: 'neutral',
    line: 'dotted',
  },
];

// ---------------------------------------------------------------------------
// Flows: named sets of connections that can be highlighted from the toolbar.
// ---------------------------------------------------------------------------
const flows = [
  {
    id: 'external-traffic',
    title: 'External traffic',
    description:
      'How a request from the internet reaches a service in the homelab: it is looked up through Cloudflare DNS, passes Cloudflare security and geoblocking, and is forwarded by the reverse proxy.',
  },
  {
    id: 'hosting',
    title: 'Hosting stack',
    description:
      'What runs on what: container workloads on the K3s cluster, its nodes on the ESXi cluster, and ESXi on the three NUCs.',
  },
  {
    id: 'monitoring',
    title: 'Monitoring',
    description:
      'Where metrics go: K3s metrics to Prometheus, ESXi metrics to InfluxDB, and both into Grafana dashboards.',
  },
  {
    id: 'authentication',
    title: 'Authentication',
    description:
      'How sign-in works for externally exposed services: it is handled by GitHub using OAuth 2.0, on an account secured with multi-factor authentication.',
  },
  {
    id: 'management',
    title: 'Management',
    description:
      'What manages what: vCenter manages the ESXi cluster and Rancher manages the K3s cluster.',
  },
];

// ---------------------------------------------------------------------------
// Components
//   id         Required, unique. Used by connections.
//   layer      Required. A layer id.
//   category   Required. A category id.
//   title      Required. Short name shown on the diagram (about 17 characters fit).
//   subtitle   Required. One short line under the title (about 21 characters fit).
//   grid       Required. [column, row], see the map at the top.
//   summary    Required. One or two sentences on what it is and why it is there.
//   facts      Required. [{ label, value }] shown in the detail panel.
//   name       Optional. Full name for the detail panel if `title` is abbreviated.
//   icon       Optional. Overrides the category's icon.
// ---------------------------------------------------------------------------
const hosts = Array.from({ length: HOST.count }, (_, index) => ({
  id: `nuc-${index + 1}`,
  layer: 'physical',
  category: 'hardware',
  title: `Intel NUC ${index + 1}`,
  subtitle: `${HOST.cores} cores · ${HOST.memoryGb} GB`,
  grid: [index, 5],
  summary: `One of ${HOST.count} identical Intel NUCs. Together they are the physical layer that every other part of the homelab runs on.`,
  facts: [
    { label: 'CPU', value: `${HOST.cpu}, ${HOST.cores} cores` },
    { label: 'Memory', value: `${HOST.memoryGb} GB RAM` },
    { label: 'Storage', value: `${HOST.storageTb} TB NVMe SSD` },
    { label: 'Hypervisor', value: HYPERVISOR },
    { label: 'Role', value: `Host in the ${HOST.count}-node ESXi cluster` },
  ],
}));

const k3sNodeFacts = (role) => [
  { label: 'Role', value: role },
  { label: 'Operating system', value: K3S_NODE.os },
  { label: 'CPU', value: `${K3S_NODE.cores} cores` },
  { label: 'Memory', value: `${K3S_NODE.memoryGb} GB RAM` },
  { label: 'Runs as', value: 'Virtual machine on the ESXi cluster' },
];

const k3sWorkers = Array.from({ length: K3S_WORKERS }, (_, index) => ({
  id: `k3s-worker-${index + 1}`,
  layer: 'container',
  category: 'kubernetes',
  icon: 'ubuntu',
  title: `Worker node ${index + 1}`,
  subtitle: K3S_NODE.os,
  grid: [index + 1, 3],
  summary: `One of the ${K3S_WORKERS} worker nodes of the K3s cluster.`,
  facts: k3sNodeFacts('Worker'),
}));

const components = [
  // Internet & Edge
  {
    id: 'internet',
    layer: 'edge',
    category: 'network',
    title: 'Internet',
    subtitle: 'Outside access',
    grid: [0, 0],
    summary:
      'Everything outside the homelab. Access from the outside goes through Cloudflare.',
    facts: [
      { label: 'Role', value: 'Where external requests come from' },
      { label: 'Way in', value: 'Cloudflare' },
    ],
  },
  {
    id: 'cloudflare-dns',
    layer: 'edge',
    category: 'network',
    icon: 'dns',
    title: 'DNS / DDNS',
    subtitle: 'Cloudflare',
    grid: [1, 0],
    summary:
      'Cloudflare is used for dynamic DNS (DDNS), which keeps the DNS record pointing at the homelab so it can be reached from the outside.',
    facts: [
      { label: 'Provider', value: 'Cloudflare' },
      { label: 'Function', value: 'Dynamic DNS (DDNS)' },
      { label: 'Purpose', value: 'Reaching the homelab from the outside' },
    ],
  },
  {
    id: 'cloudflare-security',
    layer: 'edge',
    category: 'security',
    name: 'Security & geoblocking',
    title: 'Edge security',
    subtitle: 'Geoblocking',
    grid: [0, 1],
    summary:
      'Because the homelab sits behind the Cloudflare proxy, requests meet Cloudflare security and geoblocking before they are forwarded to it.',
    facts: [
      { label: 'Provider', value: 'Cloudflare' },
      { label: 'Protection', value: 'Security and geoblocking' },
      {
        label: 'Applies to',
        value: 'Requests coming through the Cloudflare proxy',
      },
    ],
  },
  {
    id: 'cloudflare-proxy',
    layer: 'edge',
    category: 'network',
    icon: 'cloudflare',
    title: 'Reverse proxy',
    subtitle: 'Cloudflare',
    grid: [1, 1],
    summary:
      'The homelab is behind a Cloudflare proxy. It is the way in from the outside, and it is there for security, performance and geoblocking.',
    facts: [
      { label: 'Provider', value: 'Cloudflare' },
      { label: 'Role', value: 'Reverse proxy in front of the homelab' },
      { label: 'Benefits', value: 'Security, performance and geoblocking' },
    ],
  },

  // Authentication & Access
  {
    id: 'external-access',
    layer: 'access',
    category: 'security',
    icon: 'door',
    name: 'External service access',
    title: 'External access',
    subtitle: 'Exposed services',
    grid: [3, 1],
    summary:
      'Some services are exposed outside the homelab. Reaching them means signing in, and that sign-in is handled by GitHub.',
    facts: [
      { label: 'Reached through', value: 'Cloudflare' },
      { label: 'Sign-in', value: 'GitHub, using OAuth 2.0' },
      { label: 'Account protection', value: 'Multi-factor authentication' },
    ],
  },
  {
    id: 'github-oauth',
    layer: 'access',
    category: 'security',
    icon: 'github',
    title: 'GitHub OAuth 2.0',
    subtitle: 'Sign-in',
    grid: [4, 1],
    summary:
      'Authentication is handled by GitHub using OAuth 2.0, so one GitHub account is used to access the externally exposed services.',
    facts: [
      { label: 'Protocol', value: 'OAuth 2.0' },
      { label: 'Identity provider', value: 'GitHub' },
      { label: 'Used for', value: 'Externally exposed services' },
      { label: 'Account security', value: 'Multi-factor authentication' },
    ],
  },
  {
    id: 'mfa',
    layer: 'access',
    category: 'security',
    icon: 'fingerprint',
    name: 'Multi-factor authentication',
    title: 'MFA',
    subtitle: 'On the GitHub account',
    grid: [4, 0],
    summary:
      'The GitHub account used for sign-in is secured with multi-factor authentication, which makes access to the exposed services MFA-backed.',
    facts: [
      { label: 'Enforced on', value: 'The GitHub account' },
      { label: 'Covers', value: 'Sign-in to externally exposed services' },
    ],
  },

  // Container Infrastructure
  {
    id: 'workloads',
    layer: 'container',
    category: 'application',
    name: 'Container workloads',
    title: 'Workloads',
    subtitle: `${PODS} pods`,
    grid: [1, 2],
    summary:
      'The containers running on the K3s cluster. This website is one of them.',
    facts: [
      {
        label: 'Pods',
        value: `About ${PODS}, depending on the workload at the time`,
      },
      { label: 'Includes', value: 'This website' },
      { label: 'Deployment', value: 'From the CLI with YAML files' },
      { label: 'Overview', value: 'Rancher' },
    ],
  },
  {
    id: 'k3s',
    layer: 'container',
    category: 'kubernetes',
    title: 'K3s cluster',
    subtitle: `Kubernetes · ${K3S_NODES} nodes`,
    grid: [2, 2],
    summary: `A ${K3S_NODES}-node K3s Kubernetes cluster that runs the container workloads.`,
    facts: [
      { label: 'Distribution', value: 'K3s' },
      {
        label: 'Nodes',
        value: `${K3S_NODES}: 1 master and ${K3S_WORKERS} workers`,
      },
      { label: 'Operating system', value: K3S_NODE.os },
      {
        label: 'Per node',
        value: `${K3S_NODE.cores} CPU cores and ${K3S_NODE.memoryGb} GB RAM`,
      },
      { label: 'Workloads', value: `About ${PODS} pods` },
      {
        label: 'Management',
        value:
          'Rancher for the graphical overview, the CLI with YAML files for deploying',
      },
      { label: 'Monitoring', value: 'Prometheus, visualised in Grafana' },
    ],
  },
  {
    id: 'k3s-master',
    layer: 'container',
    category: 'kubernetes',
    icon: 'ubuntu',
    title: 'Master node',
    subtitle: 'Control plane',
    grid: [0, 3],
    summary: 'The master node of the K3s cluster.',
    facts: k3sNodeFacts('Master (control plane)'),
  },
  ...k3sWorkers,

  // Virtualization
  {
    id: 'vcenter',
    layer: 'virtualization',
    category: 'virtualization',
    icon: 'serverCog',
    title: 'vCenter Server',
    subtitle: 'Version 8.0',
    grid: [0, 4],
    summary: `${VCENTER} is there for manageability: it manages the ${HOST.count} ESXi hosts as one cluster.`,
    facts: [
      { label: 'Version', value: VCENTER },
      { label: 'Role', value: 'Management of the ESXi cluster' },
      { label: 'Hosts in the cluster', value: String(HOST.count) },
      {
        label: 'Cluster features',
        value: 'High availability, automatic vMotion and DRS',
      },
    ],
  },
  {
    id: 'esxi',
    layer: 'virtualization',
    category: 'virtualization',
    title: 'ESXi cluster',
    subtitle: `ESXi 8.0 · ${HOST.count} hosts`,
    grid: [1, 4],
    summary: `${HYPERVISOR} runs on all ${HOST.count} NUCs, joined into one cluster for high availability and redundancy.`,
    facts: [
      { label: 'Hypervisor', value: HYPERVISOR },
      { label: 'Cluster', value: `${HOST.count} nodes, one per Intel NUC` },
      { label: 'Managed by', value: VCENTER },
      { label: 'Availability', value: 'High availability and redundancy' },
      { label: 'Resource management', value: 'Automatic vMotion and DRS' },
      {
        label: 'Software',
        value: 'Latest releases through VMware User Group (VMUG) membership',
      },
      { label: 'Monitoring', value: 'InfluxDB, visualised in Grafana' },
    ],
  },

  // Physical Infrastructure
  ...hosts,

  // Management & Observability
  {
    id: 'rancher',
    layer: 'management',
    category: 'application',
    icon: 'dashboard',
    title: 'Rancher',
    subtitle: 'Cluster management',
    grid: [3, 2],
    summary:
      'Rancher manages the K3s cluster graphically. Deploying straight from the CLI with YAML files is useful too, but Rancher gives a clear overview of the cluster and its workloads.',
    facts: [
      { label: 'Purpose', value: 'Graphical management of the K3s cluster' },
      { label: 'Shows', value: 'The cluster and its workloads' },
      { label: 'Alongside', value: 'The CLI with YAML files' },
    ],
  },
  {
    id: 'prometheus',
    layer: 'management',
    category: 'application',
    icon: 'flame',
    title: 'Prometheus',
    subtitle: 'K3s metrics',
    grid: [3, 3],
    summary:
      'Prometheus is the monitoring source for the K3s cluster. Grafana is paired with it to show the data.',
    facts: [
      { label: 'Monitors', value: 'The K3s cluster' },
      { label: 'Shown in', value: 'Grafana' },
    ],
  },
  {
    id: 'influxdb',
    layer: 'management',
    category: 'application',
    icon: 'database',
    title: 'InfluxDB',
    subtitle: 'ESXi metrics',
    grid: [3, 4],
    summary:
      'InfluxDB is the monitoring source for the ESXi cluster. Grafana is paired with it to show the data.',
    facts: [
      { label: 'Monitors', value: 'The ESXi cluster' },
      { label: 'Shown in', value: 'Grafana' },
    ],
  },
  {
    id: 'grafana',
    layer: 'management',
    category: 'application',
    icon: 'chart',
    title: 'Grafana',
    subtitle: 'Dashboards',
    grid: [4, 3.5],
    summary:
      'Grafana visualises the monitoring data and holds the dashboards for both clusters.',
    facts: [
      { label: 'Purpose', value: 'Visualising data and building dashboards' },
      { label: 'K3s metrics', value: 'From Prometheus' },
      { label: 'ESXi metrics', value: 'From InfluxDB' },
      { label: 'Monitored', value: 'The K3s cluster and the ESXi cluster' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Connections
//   from, to   Required. Component ids. For directed types the arrow points at `to`.
//   type       Required. A connection type id.
//   label      Required. Two or three words, shown on the line when highlighted.
//   flows      Optional. Ids of the flows this connection is part of.
//   sides      Optional. [fromSide, toSide], each 'top' | 'right' | 'bottom' |
//              'left'. Only needed if the automatic choice routes a line badly.
// ---------------------------------------------------------------------------
const connections = [
  // How external traffic reaches the homelab
  {
    from: 'internet',
    to: 'cloudflare-dns',
    type: 'traffic',
    label: 'Domain lookup',
    flows: ['external-traffic'],
  },
  {
    from: 'internet',
    to: 'cloudflare-security',
    type: 'traffic',
    label: 'Incoming requests',
    flows: ['external-traffic'],
  },
  {
    from: 'cloudflare-security',
    to: 'cloudflare-proxy',
    type: 'traffic',
    label: 'Allowed requests',
    flows: ['external-traffic'],
  },
  {
    from: 'cloudflare-dns',
    to: 'cloudflare-proxy',
    type: 'logical',
    label: 'Both Cloudflare',
    flows: ['external-traffic'],
  },
  {
    from: 'cloudflare-proxy',
    to: 'workloads',
    type: 'traffic',
    label: 'Proxied requests',
    flows: ['external-traffic'],
  },
  {
    from: 'cloudflare-proxy',
    to: 'external-access',
    type: 'traffic',
    label: 'Outside access',
    flows: ['external-traffic', 'authentication'],
  },

  // How sign-in works for exposed services
  {
    from: 'external-access',
    to: 'github-oauth',
    type: 'auth',
    label: 'Sign-in',
    flows: ['authentication'],
  },
  {
    from: 'github-oauth',
    to: 'mfa',
    type: 'auth',
    label: 'Secured by',
    flows: ['authentication'],
  },

  // What runs on what
  {
    from: 'workloads',
    to: 'k3s',
    type: 'hosting',
    label: 'As pods',
    flows: ['hosting'],
  },
  ...['k3s-master', ...k3sWorkers.map((worker) => worker.id)].map((id) => ({
    from: 'k3s',
    to: id,
    type: 'logical',
    label: 'Cluster node',
    flows: ['hosting'],
  })),
  ...['k3s-master', ...k3sWorkers.map((worker) => worker.id)].map((id) => ({
    from: id,
    to: 'esxi',
    type: 'hosting',
    label: 'Virtual machine',
    flows: ['hosting'],
  })),
  ...hosts.map((host) => ({
    from: 'esxi',
    to: host.id,
    type: 'hosting',
    label: 'Installed on',
    flows: ['hosting'],
  })),

  // What manages what
  {
    from: 'vcenter',
    to: 'esxi',
    type: 'management',
    label: 'Manages',
    flows: ['management'],
  },
  {
    from: 'rancher',
    to: 'k3s',
    type: 'management',
    label: 'Manages',
    flows: ['management'],
  },

  // Where monitoring data goes
  {
    from: 'k3s',
    to: 'prometheus',
    type: 'telemetry',
    label: 'K3s metrics',
    flows: ['monitoring'],
  },
  {
    from: 'esxi',
    to: 'influxdb',
    type: 'telemetry',
    label: 'ESXi metrics',
    flows: ['monitoring'],
  },
  {
    from: 'prometheus',
    to: 'grafana',
    type: 'telemetry',
    label: 'Data source',
    flows: ['monitoring'],
  },
  {
    from: 'influxdb',
    to: 'grafana',
    type: 'telemetry',
    label: 'Data source',
    flows: ['monitoring'],
  },
];

// ---------------------------------------------------------------------------
// Statistics shown above the diagram. Totals are worked out from the facts above.
// ---------------------------------------------------------------------------
const stats = [
  { label: 'Physical hosts', value: String(HOST.count) },
  { label: 'CPU cores', value: String(HOST.count * HOST.cores) },
  { label: 'Memory', value: `${HOST.count * HOST.memoryGb} GB` },
  { label: 'NVMe storage', value: `${HOST.count * HOST.storageTb} TB` },
  { label: 'Kubernetes nodes', value: String(K3S_NODES) },
  { label: 'Typical pods', value: PODS },
];

export const homelab = {
  layers,
  categories,
  connectionTypes,
  flows,
  components,
  connections,
  stats,
};
