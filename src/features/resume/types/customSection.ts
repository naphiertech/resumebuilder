export type CustomFieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'number'
  | 'email'
  | 'tel'
  | 'url'
  | 'checkbox'
  | 'select'
  | 'dateRange'
  | 'location'
  | 'bullets';

export interface CustomFieldDefinition {
  id: string;
  label: string;
  type: CustomFieldType;
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
}

export interface CustomSectionEntry {
  id: string;
  values: Record<string, string | number | boolean | string[]>;
}

export interface CustomSection {
  id: string; // e.g. "custom:awards-1" or "awards-1"
  type: 'custom';
  title: string;
  fields: CustomFieldDefinition[];
  entries: CustomSectionEntry[];
}

export interface CustomSectionPreset {
  id: string;
  title: string;
  description: string;
  iconName?: string;
  fields: CustomFieldDefinition[];
  defaultEntry?: Record<string, string | number | boolean | string[]>;
}

export const CUSTOM_SECTION_PRESETS: CustomSectionPreset[] = [
  {
    id: 'awards',
    title: 'Awards & Honors',
    description: 'Recognitions, competitions, and academic or industry honors.',
    fields: [
      { id: 'title', label: 'Award / Honor Title', type: 'text', placeholder: 'e.g. Best Capstone Innovation Award' },
      { id: 'issuer', label: 'Granting Organization', type: 'text', placeholder: 'e.g. Tech Innovation Summit' },
      { id: 'date', label: 'Award Date', type: 'date', placeholder: 'e.g. 2024-05-15' },
      { id: 'description', label: 'Summary / Achievement', type: 'textarea', placeholder: 'e.g. Selected 1st out of 35 engineering teams for novel architecture' },
    ],
  },
  {
    id: 'certifications',
    title: 'Certifications',
    description: 'Professional certificates, badges, and verified licenses.',
    fields: [
      { id: 'title', label: 'Certification Name', type: 'text', placeholder: 'e.g. AWS Certified Solutions Architect' },
      { id: 'issuer', label: 'Issuing Organization', type: 'text', placeholder: 'e.g. Amazon Web Services' },
      { id: 'date', label: 'Issue Date', type: 'date', placeholder: 'e.g. 2024-03-01' },
      { id: 'url', label: 'Verification URL', type: 'url', placeholder: 'e.g. https://aws.amazon.com/verify/12345' },
      { id: 'description', label: 'Details / Skills', type: 'textarea', placeholder: 'e.g. Validated cloud architecture and security principles' },
    ],
  },
  {
    id: 'volunteer',
    title: 'Volunteer Experience',
    description: 'Community service, open-source volunteering, and causes.',
    fields: [
      { id: 'organization', label: 'Organization / Initiative', type: 'text', placeholder: 'e.g. Code for Good' },
      { id: 'role', label: 'Role / Contribution', type: 'text', placeholder: 'e.g. Volunteer Software Instructor' },
      { id: 'location', label: 'Location', type: 'location', placeholder: 'e.g. Metro Region / Remote' },
      { id: 'dateRange', label: 'Timeframe', type: 'dateRange', placeholder: 'e.g. Jan 2023 – Dec 2023' },
      { id: 'bullets', label: 'Contributions & Impact', type: 'bullets', placeholder: 'Describe volunteer impact...' },
    ],
  },
  {
    id: 'publications',
    title: 'Publications & Research',
    description: 'Academic papers, conference proceedings, or technical articles.',
    fields: [
      { id: 'title', label: 'Paper / Article Title', type: 'text', placeholder: 'e.g. High-Throughput Stream Processing on Edge Nodes' },
      { id: 'publisher', label: 'Journal / Conference / Publisher', type: 'text', placeholder: 'e.g. IEEE Regional Computing Conference' },
      { id: 'date', label: 'Publication Date', type: 'date', placeholder: 'e.g. 2023-11-10' },
      { id: 'url', label: 'DOI / Link', type: 'url', placeholder: 'e.g. https://doi.org/10.1109/...' },
      { id: 'description', label: 'Abstract / Key Takeaway', type: 'textarea', placeholder: 'Brief summary of methodology and results...' },
    ],
  },
  {
    id: 'leadership',
    title: 'Leadership & Governance',
    description: 'Team lead roles, committee chairs, and community governance.',
    fields: [
      { id: 'organization', label: 'Organization / Guild', type: 'text', placeholder: 'e.g. University Tech Advisory Board' },
      { id: 'role', label: 'Leadership Position', type: 'text', placeholder: 'e.g. Committee Chairperson' },
      { id: 'dateRange', label: 'Term of Office', type: 'dateRange', placeholder: 'e.g. 2022 – 2024' },
      { id: 'bullets', label: 'Key Milestones', type: 'bullets', placeholder: 'Describe leadership initiatives...' },
    ],
  },
  {
    id: 'organizations',
    title: 'Organizations & Memberships',
    description: 'Professional societies and member networks.',
    fields: [
      { id: 'organization', label: 'Society / Network Name', type: 'text', placeholder: 'e.g. Association for Computing Machinery (ACM)' },
      { id: 'role', label: 'Membership Level / Role', type: 'text', placeholder: 'e.g. Professional Member' },
      { id: 'date', label: 'Active Years / Date', type: 'text', placeholder: 'e.g. 2021 – Present' },
      { id: 'description', label: 'Activities Summary', type: 'textarea', placeholder: 'Participation in local chapter technical seminars...' },
    ],
  },
  {
    id: 'languages',
    title: 'Languages',
    description: 'Natural spoken/written languages and proficiency levels.',
    fields: [
      { id: 'language', label: 'Language', type: 'text', placeholder: 'e.g. German' },
      { id: 'proficiency', label: 'Proficiency Level', type: 'text', placeholder: 'e.g. Professional Working Proficiency (B2/C1)' },
      { id: 'description', label: 'Notes / Certifications', type: 'textarea', placeholder: 'e.g. Goethe-Zertifikat B2 certified' },
    ],
  },
  {
    id: 'interests',
    title: 'Interests & Hobbies',
    description: 'Extracurricular passions, open-source hobbies, or athletics.',
    fields: [
      { id: 'category', label: 'Area / Topic', type: 'text', placeholder: 'e.g. Distributed Computing Research, Chess' },
      { id: 'description', label: 'Details', type: 'textarea', placeholder: 'e.g. Active contributor to open-source network protocol analyzers' },
    ],
  },
  {
    id: 'custom',
    title: 'Custom Section',
    description: 'Build your own custom section with custom fields.',
    fields: [
      { id: 'title', label: 'Entry Title', type: 'text', placeholder: 'e.g. Title / Item' },
      { id: 'subtitle', label: 'Subtitle / Org', type: 'text', placeholder: 'e.g. Organization / Subtitle' },
      { id: 'date', label: 'Date / Period', type: 'date', placeholder: 'e.g. 2024-01-01' },
      { id: 'description', label: 'Description', type: 'textarea', placeholder: 'Describe accomplishments...' },
    ],
  },
];
