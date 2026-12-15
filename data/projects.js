// Projects organized by category
// "dev" and "ops" have detail pages, "blog" is a direct external link

import devops from '@/public/images/devops.webp';
import k3s from '@/public/images/k3s.webp';

export const projectCategories = [
  {
    id: 'ops',
    title: 'Ops',
    icon: '⚙️',
    shortDescription: 'On-premises, cloud, IAM, and container orchestration',
    description: 'Operations projects spanning infrastructure automation, cloud platforms, identity management, and container orchestration. There are more but not shared here for confidentiality reasons.',
    image: devops,
    projects: [
      {
        title: 'Azure SMB Migration & Management',
        company: 'Work',
        period: '2021 - 2023',
        description: 'Led migration of 15+ small and medium businesses from on-premise infrastructure to Azure cloud. Implemented Microsoft 365, Intune, and AVD solutions.',
        technologies: ['Azure', 'Microsoft 365', 'Intune', 'AVD', 'Terraform', 'Customer Relations'],
      },
      {
        title: 'On-call technical infrastructure support for regional healthcare provider',
        company: 'Work',
        period: '2023-2025',
        description: 'Was on call one week a month 24/7 for critical application/infra support. This involved all kinds of troubleshooting and incident response for a wide variety of applications and infrastructure components.',
        technologies: ['Incident Response', 'Troubleshooting', 'ITIL', 'Monitoring'],
      },
      {
        title: 'Datacenter Virtualization and Storage Management',
        company: 'Work',
        period: '2023 - 2025',
        description: 'Maintained and setup new HPE Synergy blade servers. Managed vSphere environment for a regional healthcare provider.',
        technologies: ['vSphere', 'HPE Synergy', 'HPE Primera', 'Monitoring', 'Automation'],
      },
      {
        title: 'Identity Provider Infrastructure Setup',
        company: 'Work',
        period: '2023 - 2025',
        description: 'Led/part of the IAM team in designing and maintaining the centralized Identity Provider infra + federations. Semi-automated federation onboarding. 70+ applications now use this identity provider with custom flows and swedish healthcare standards for authentication.',
        technologies: ['SAML2.0', 'OAuth2.0', 'SOAP', 'LDAP', 'SITHS', 'Identity Brokering', 'HSA']
      },
      {
        title: 'K3s Kubernetes Cluster Infrastructure',
        company: 'Personal',
        period: '2024 - 2025',
        description: 'Built and maintain 3-node K3s Kubernetes cluster that ran this website and other containerized services. Complete autonomous setup. Was later rewritten for Civo Cloud managed kubernetes.',
        technologies: ['K3s', 'Kubernetes', 'Docker', 'Rancher', 'Prometheus', 'Grafana'],
        link: 'https://github.com/alex-rosta/civo-env',
      },
    ],
  },
  {
    id: 'dev',
    title: 'Dev',
    icon: '💻',
    shortDescription: 'Software development and tooling',
    description: 'Development projects like custom tools, exporters, and web applications.',
    image: k3s,
    projects: [
      {
        title: 'SAML Certificate Exporter for Keycloak',
        company: 'Work',
        period: '2026',
        description: 'Built a custom exporter tool to automate the extraction of SAML metadata and certificates from Keycloak for monitoring in Grafana. Deployed on Openshift cluster with Prometheus monitoring.',
        technologies: ['Python', 'Keycloak', 'SAML2.0', 'Grafana', 'Openshift'],
      },
      {
        title: 'World of Warcraft Armory \'replica\'',
        company: 'Personal',
        period: '2025',
        description: 'Built and containerized a Go web application that mimics the World of Warcraft Armory, fetching data from Blizzard API and Warcraftlogs API. Displayed character information and Guild information. It has a helmchart and is deployable on Kubernetes. Currently spins for free on https://fly.io',
        technologies: ['Go', 'Redis', 'Tailwind CSS'],
        link: 'https://wow.rosta.dev',
      },
      {
        title: 'Tech Blog',
        company: 'Personal',
        period: '2025',
        description: 'Developed a blog using Go that parses .md files using Goldmark. Serves as a docs website for myself mostly to not forget key concepts.',
        technologies: ['Go', 'Tailwind CSS'],
        link: 'https://tech.rosta.dev',
      }
    ],
  },
  {
    id: 'blog',
    title: 'Blog',
    icon: '📝',
    shortDescription: 'Technical blog',
    href: 'https://tech.rosta.dev',
  },
];
