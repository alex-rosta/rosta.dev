// Career Timeline Content

import cambio from '@/public/images/cambio.webp';
import healthcare from '@/public/images/healthcare.webp';
import regionsormland from '@/public/images/regionsormland.webp';
import hpe from '@/public/images/hpe.webp';
import azure from '@/public/images/azure.webp';
import gibon from '@/public/images/gibon.png';
import nykoping from '@/public/images/nykoping.webp';

export const careerTimelineData = [
  {
    title: '2025may-now',
    content: {
      description:
        'Working at Cambio Group as a Systems Engineer. Main focus is on automation and infrastructure management.',
      images: [
        {
          src: cambio,
          alt: 'Cambio template',
          type: 'image',
        },
        {
          src: healthcare,
          alt: 'Healthcare template',
          type: 'image',
        },
      ],
      textBlocks: [
        {
          text: 'Managing EHR application environments for 9+ regions in Sweden, and one country. \n\nAutomating infrastructure management tasks using whatever tools fit the job, such as PowerShell, Python, Terraform, Ansible and more.',
          type: 'description',
        },
        {
          text: '✅ IaC\n✅ Red Hat Build of Keycloak\n✅ Ansible Automation Platform\n✅ Identity Brokering\n✅ Devops\n✅ OpenShift',
          type: 'achievements',
        },
      ],
    },
  },

  {
    title: '2023feb-2025may',
    content: {
      description:
        'Working at Region Sörmland as an Infrastructure Engineer. My main focus is on IAM and Server/Storage/Backup.',
      images: [
        {
          src: regionsormland,
          alt: 'Region Sörmland template',
          type: 'image',
        },
        {
          src: hpe,
          alt: 'hpe template',
          type: 'image',
        },
      ],
      textBlocks: [
        {
          text: 'Working with enterprise infrastructure, I have learned a lot about Identity Access Management, Server, Storage and Backup.\n\nI worked 50% as the lead of the Identity Access Management team, and other 50% in the Server/Storage/Backup team maintaining the virtualization environment and the datacenters.',
          type: 'description',
        },
        {
          text: '✅ PhenixID\n✅ Active Directory\n✅ Entra ID\n✅ vSphere,\n✅ PKI\n✅ Linux\n✅ HPE Synergy\n✅ HPE Primera',
          type: 'achievements',
        },
      ],
    },
  },
  {
    title: '2021-2023',
    content: {
      description:
        'Worked at Gibon as an IT consultant. My main focus was on Azure and Microsoft 365.',
      images: [
        {
          src: azure,
          alt: 'azure template',
          type: 'image',
        },
        {
          src: gibon,
          alt: 'Gibon template',
          type: 'image',
        },
      ],
      textBlocks: [
        {
          text: 'Migrated several medium and small businesses to Azure compute and Microsoft 365.\n\nAlso maintained and developed new solutions for existing customers.',
          type: 'description',
        },
        {
          text: '✅ Terraform\n✅ Azure\n✅ Microsoft 365\n✅ Intune\n✅ AVD',
          type: 'achievements',
        },
      ],
    },
  },
  {
    title: '2019-2021',
    content: {
      description:
        'Started as a support technician at a municipality and region.',
      images: [
        {
          src: regionsormland,
          alt: 'support template',
          type: 'image',
        },
        {
          src: nykoping,
          alt: 'it support template',
          type: 'image',
        },
      ],
      textBlocks: [
        {
          text: '✅ Supporting end-users\n✅ Troubleshooting\n✅ Windows\n✅ Hardware',
          type: 'achievements',
        },
      ],
    },
  },
];
