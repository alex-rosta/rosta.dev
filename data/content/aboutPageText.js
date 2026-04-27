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
    learning: {
      title: 'Learning',
      mainTitle: 'Aspirations',
      description: "I'm currently mastering Devops concepts. Kubernetes, CI/CD, Helm and more.",
      buttonText: 'View Roadmap',
      buttonLink: 'https://roadmap.sh/devops',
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
      get description() {
        const start = new Date(2023, 5);
        const now = new Date();
        let years = now.getFullYear() - start.getFullYear();
        let months = now.getMonth() - start.getMonth();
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
