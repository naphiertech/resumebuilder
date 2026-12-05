import { ResumeData, DEFAULT_SECTION_ORDER } from '../types/resume';

export const initialResume: ResumeData = {
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  personalInfo: {
    fullName: 'DAMIAN S. MERCER',
    location: 'Aethelgard City, West Sector',
    phone: '+1 (555) 839-2041',
    email: 'damian.mercer.dev@example.org',
    linkedin: 'https://linkedin.com/in/damianmercer',
    github: 'https://github.com/damianmercer',
    headerBullets: [
      'Distributed Systems & Microservices',
      'Full-Stack TypeScript & React',
      'Cloud Infrastructure & CI/CD',
      'Automated Testing & Telemetry',
    ],
  },
  education: [
    {
      id: 'edu-1',
      institution: 'VALIANT INSTITUTE OF TECHNOLOGY',
      location: 'Aethelgard City',
      degree: 'BS Information Technology',
      year: '2024',
      major: 'Cloud & Systems Architecture',
      minor: 'Cybersecurity Operations',
      gwa: '1.45 / 1.00 (Magna Cum Laude); Chancellor’s Honor Roll, 2021–2024',
      coursework: 'Distributed Systems, Cloud Architecture, Database Systems, Network Security, Full-Stack Web Engineering',
    },
    {
      id: 'edu-2',
      institution: 'NEXIS APPLIED SOFTWARE FELLOWSHIP',
      location: 'Remote, Pacific Sector',
      degree: 'Intensive program in Distributed Systems and Cloud-Native Engineering',
      year: '2023',
    },
  ],
  workExperience: [
    {
      id: 'work-1',
      company: 'CYBERPULSE NETWORKS',
      companyDescription: 'distributed telemetry platform',
      location: 'Silverstone Technopark',
      position: 'Junior Systems Developer',
      startDate: '2024-01-01',
      endDate: '',
      isCurrent: true,
      highlights: [
        'Engineered event-driven microservices in Go and TypeScript serving 45,000+ daily active streams, cutting telemetry processing latency by 35%',
        'Architected real-time monitoring interfaces in React and Tailwind CSS, improving operational incident triage speed by 28%',
        'Established automated continuous integration testing pipelines (Playwright, Jest), elevating branch test coverage from 42% to 88% and reducing regression defects',
      ],
    },
    {
      id: 'work-2',
      company: 'AURORA CLOUD LABS',
      location: 'Port Vesper, Orion Region',
      position: 'Software Development Intern',
      startDate: '2022-06-01',
      endDate: '2023-12-31',
      isCurrent: false,
      highlights: [
        'Refactored legacy monolithic API services into modular microservices in Node.js, reducing server memory footprint by 30%',
        'Automated periodic database synchronization pipelines with Python scripts, saving 12+ engineering hours weekly and integrating third-party payment APIs',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'SOLARIS TRANSIT TRACKER',
      type: 'Mobile App',
      year: '2023',
      highlights: [
        'Built a cross-platform mobile application in React Native mapping multimodal urban transit routes with live GPS telemetry; 1,200+ active users',
        'Designed offline geospatial route caching to allow uninterrupted navigation and itinerary lookups without active cellular data',
      ],
    },
    {
      id: 'proj-2',
      name: 'APEX LEDGER & INVENTORY ENGINE',
      year: '2022',
      highlights: [
        'Developed a web-based automated point-of-sale and inventory forecasting application for retail operations using PostgreSQL and Express',
        'Awarded Most Innovative Capstone Project (selected 1st out of 32 engineering cohorts)',
      ],
    },
  ],
  activities: [
    {
      id: 'act-1',
      organization: 'ASSOCIATION OF COMPUTING PIONEERS (ACP)',
      location: 'Aethelgard City',
      role: 'Technical Director',
      startDate: '2022-08-01',
      endDate: '2024-05-31',
      isCurrent: false,
      highlights: [
        'Organized 12 hands-on software development workshops and a 48-hour algorithmic hackathon for 320+ collegiate participants',
        'Mentored 25+ apprentice engineers in Git collaboration, asynchronous architecture, and technical problem-solving',
      ],
    },
    {
      id: 'act-2',
      organization: 'OPEN ALGORITHM GUILD',
      location: 'Aethelgard City',
      role: 'Lead Competitor',
      startDate: '2021-06-01',
      endDate: '2024-05-31',
      isCurrent: false,
      highlights: [
        'Represented the institute in inter-collegiate algorithmic programming competitions, ranking in the top 8% nationally across 150+ teams',
      ],
    },
  ],
  additional: {
    technicalSkills: 'Proficient in TypeScript/JavaScript, Go, Python, React, Node.js, PostgreSQL, Docker, Tailwind CSS; Familiar with Kubernetes, Redis, GraphQL, CI/CD, and AWS',
    certifications: 'HashiCorp Certified Terraform Associate; Linux Foundation – Certified Node.js Application Developer',
    languages: 'English (fluent), Spanish (conversational)',
  },
  characterReferences: [
    {
      id: 'ref-1',
      fullName: 'ENGR. MARCUS T. REYES',
      position: 'VP of Engineering',
      company: 'CyberPulse Networks',
      phone: '+1 (555) 412-8890',
      email: 'm.reyes@cyberpulse.example.org',
      relationship: 'Direct Supervisor',
    },
    {
      id: 'ref-2',
      fullName: 'DR. ELENA V. CASTRO',
      position: 'Dean, College of Computing',
      company: 'Valiant Institute of Technology',
      phone: '+1 (555) 791-3342',
      email: 'elena.castro@valiant.example.edu',
      relationship: 'Academic Adviser',
    },
  ],
  customSections: {},
};
