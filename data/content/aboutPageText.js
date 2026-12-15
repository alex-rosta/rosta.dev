// About Page Text Content
// This file contains all the text content for the about page
// Edit this file to change the text displayed on the about page

export const aboutPageText = {
  // Words for the flip animation
  flipWords: [
    'IAM',
    'Kubernetes',
    'Cloud',
    'Linux',
    'Docker',
    'CI/CD',
    'K8s',
    'SAML2.0',
    'OAuth2.0',
    'OpenID Connect',
    'Azure',
    'AWS',
    'Python',
    'PowerShell',
    'Next.js',
    'VMware',
    'Ansible',
    'Terraform',
    'Helm',
    'Prometheus',
    'Grafana',
    'GitOps',
    'ArgoCD',
    'Identity Brokering',
    'Red Hat Build of Keycloak'
  ],

  // Tab content
  tabs: {
    aboutMe: {
      title: 'About Me',
      description: "Welcome to my about page. I'm a Systems Engineer, currently working in Sweden.",
      buttonText: 'View Career',
      buttonLink: '/career',
    },
    projects: {
      title: 'Projects',
      mainTitle: 'Projects',
      description: "A selection of things I've built or worked on. Browse by category or check out the blog.",
    },
    homelab: {
      title: 'Homelab',
      mainTitle: 'Homelab',
      description: "Where I host this application and other services. It's a place where I can test new technologies and learn new things.",
      buttonText: 'View setup',
      buttonLink: '/lab',
    },
    cat: {
      title: 'Cat?',
      mainTitle: 'Tessa',
      // Takes the current { year, month } from useCurrentMonth() rather than reading
      // the clock itself, so the server and client render the same text.
      description({ year, month }) {
        const start = new Date(2023, 5);
        let years = year - start.getFullYear();
        let months = month - start.getMonth();
        if (months < 0) { years--; months += 12; }
        const parts = [];
        if (years > 0) parts.push(`${years} year${years > 1 ? 's' : ''}`);
        if (months > 0) parts.push(`${months} month${months > 1 ? 's' : ''}`);
        const age = parts.join(' and ') || 'less than a month';
        return `Mandatory cat content. This is Tessa, she's about ${age} old.`;
      },
      buttonText: null,
      buttonLink: null,
    },
  },
};
