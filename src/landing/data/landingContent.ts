export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  tag?: string;
  iconName: string;
  previewType?: 'dnd' | 'export' | 'custom' | 'mirror' | 'speed' | 'format';
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface UseCaseItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tag: string;
  iconName: string;
}

export const LANDING_NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Custom Sections', href: '#custom-sections' },
  { label: 'Templates', href: '#templates' },
  { label: 'FAQ', href: '#faq' },
];

export const HERO_CONTENT = {
  badge: '✨ The Visual A4 Resume Builder',
  title: 'Build your resume. See it come to life.',
  subtitle:
    'Create, organize, and customize your resume with a real-time live preview that updates as you type. Export clean vector PDFs or native editable Word documents in seconds.',
  ctaPrimary: 'Create Your Resume →',
  ctaSecondary: 'See How It Works',
  proofPoints: [
    'Real-time live preview',
    'Pixel-perfect PDF & Word DOCX export',
    'Universal custom sections',
    '100% Free & local privacy',
  ],
};

export const FEATURES_DATA: FeatureItem[] = [
  {
    id: 'live-preview',
    title: 'Instant Live Preview',
    description:
      'Every keystroke immediately renders directly onto a standard A4 document sheet with authentic Garamond typography.',
    tag: 'Synchronized',
    iconName: 'Eye',
    previewType: 'mirror',
  },
  {
    id: 'dnd-reordering',
    title: 'Drag & Drop Section Ordering',
    description:
      'Move Education above Work Experience or slide Projects to the top. The editor and live preview reorder simultaneously in real time.',
    tag: 'Single Source',
    iconName: 'MoveVertical',
    previewType: 'dnd',
  },
  {
    id: 'custom-sections',
    title: 'Universal Custom Sections',
    description:
      'Add Awards, Certifications, Publications, Volunteer Experience, Leadership, or define your own field schemas with zero templates locked in.',
    tag: 'Extensible',
    iconName: 'Sparkles',
    previewType: 'custom',
  },
  {
    id: 'pdf-export',
    title: 'Vector PDF Export',
    description:
      'Download clean, ATS-compliant A4 vector PDFs generated with selectable text and exact single-page formatting.',
    tag: 'Print Ready',
    iconName: 'FileText',
    previewType: 'export',
  },
  {
    id: 'docx-export',
    title: 'Editable Microsoft Word Export',
    description:
      'Export real .docx files with genuine paragraphs, right-aligned tab stops, and bullet levels—never a broken converted PDF.',
    tag: 'Native .docx',
    iconName: 'FileCode',
    previewType: 'format',
  },
  {
    id: 'responsive-device',
    title: 'Every Device Supported',
    description:
      'Work seamlessly on your desktop monitor, tablet in portrait or landscape, or review and edit directly on your phone.',
    tag: 'Touch & Mouse',
    iconName: 'Smartphone',
    previewType: 'speed',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Enter Your Information',
    description:
      'Fill in your education, work history, projects, and skills through clean, focused accordion forms.',
    badge: 'Structured Data',
  },
  {
    step: '02',
    title: 'Reorder & Customize Sections',
    description:
      'Drag sections to highlight your strongest achievements, and add custom sections like Awards or Volunteer roles.',
    badge: 'Drag & Drop',
  },
  {
    step: '03',
    title: 'Export in PDF or Word',
    description:
      'Download a print-ready vector PDF or an editable .docx file ready for job applications and recruiter submissions.',
    badge: 'One Click',
  },
];

export const USE_CASES_DATA: UseCaseItem[] = [
  {
    id: 'students',
    title: 'Students & Graduates',
    subtitle: 'Internships, OJT & Entry Roles',
    description:
      'Highlight coursework, academic honors, capstone projects, and student org leadership before you have 10 years of experience.',
    tag: 'Academic Focus',
    iconName: 'GraduationCap',
  },
  {
    id: 'developers',
    title: 'Software Engineers',
    subtitle: 'Developers, DevOps & Tech Leads',
    description:
      'Showcase open-source projects, key system contributions, telemetry metrics, and technical skill stacks with clean typography.',
    tag: 'Technical Focus',
    iconName: 'Code',
  },
  {
    id: 'job-seekers',
    title: 'Professionals & Switchers',
    subtitle: 'Career Progression & Lateral Moves',
    description:
      'Rearrange your timeline and craft custom sections to highlight specialized certifications, publications, and impact.',
    tag: 'Career Growth',
    iconName: 'Briefcase',
  },
];

export const TEMPLATES_DATA = [
  {
    id: 'developer',
    name: 'Developer Standard',
    tag: 'Available Now',
    description: 'The proven single-page Garamond standard used by leading technology and systems engineers.',
    active: true,
    font: 'EB Garamond / Times',
    style: 'Classic Academic / Tech ATS',
  },
  {
    id: 'professional-standard',
    name: 'Professional Standard',
    tag: 'Available Now',
    description: 'Identical Garamond precision enhanced with a 2×2 applicant photo header and Character References.',
    active: true,
    font: 'EB Garamond / Times',
    style: 'Formal 2×2 Photo + References',
  },
  {
    id: 'minimal-modern',
    name: 'Modern Sans',
    tag: 'Coming Soon',
    description: 'A contemporary sans-serif layout with high typographic contrast and clean hairline separators.',
    active: false,
    font: 'Geist / Inter',
    style: 'Modern Minimalist',
  },
];

export const FAQ_DATA: FAQItem[] = [
  {
    question: 'Can I export my resume as a PDF and as a Word document?',
    answer:
      'Yes! You can download both a high-resolution vector PDF (generated with @react-pdf/renderer) and a native Microsoft Word .docx file with real tab stops, headings, and bullet levels.',
  },
  {
    question: 'Can I import an existing PDF or Word resume?',
    answer:
      'Yes! The client-side Universal Resume Importer parses existing PDF and DOCX files directly in your browser. It automatically extracts your personal details, education, work experience, projects, skills, and custom sections so you never have to start from scratch.',
  },
  {
    question: 'How does AI Job Match work and is my resume private?',
    answer:
      'Job Match evaluates your current resume against target job descriptions using Gemini AI. It calculates match scores, pinpoints demonstrated qualifications, flags missing requirements, and offers actionable suggestions. Your resume data is sanitized before analysis and never stored or used to train public AI models.',
  },
  {
    question: 'How does section drag-and-drop work?',
    answer:
      'Sections in the editor can be grabbed and dragged to any position. The live A4 preview, the exported PDF, and the exported Word document immediately update in that exact same order.',
  },
  {
    question: 'Can I add my own custom sections like Awards or Publications?',
    answer:
      'Yes! The Universal Custom Section system lets you create custom sections from presets (Awards, Certifications, Volunteer Experience, Publications, Leadership, Organizations, Languages, Interests) or build your own custom field schemas.',
  },
  {
    question: 'Is my resume data saved automatically?',
    answer:
      'Yes, all changes are saved locally to your browser’s localStorage in real time. When you reopen or refresh the application, your resume, custom sections, and order are preserved.',
  },
  {
    question: 'Does the application work on mobile and tablet devices?',
    answer:
      'Yes. The interface adapts intelligently. On phones and tablets, you get a clean two-mode switcher between the Editor and the auto-scaled A4 Preview with full touch drag-and-drop support.',
  },
  {
    question: 'Is there any fee, subscription, or watermark?',
    answer:
      'No. The resume builder is 100% free to use. There are no subscriptions, no account paywalls, and no watermarks placed on your exported documents.',
  },
  {
    question: 'Can I undo or redo my edits?',
    answer:
      'Yes! The app includes full Undo (Ctrl+Z) and Redo (Ctrl+Y) history for all text edits, section reordering, entry additions, and custom section management.',
  },
];
