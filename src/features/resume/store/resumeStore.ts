import { create } from 'zustand';
import { 
  ResumeData, 
  SectionId,
  TemplateId,
  DEFAULT_SECTION_ORDER,
  PROFESSIONAL_STANDARD_SECTION_ORDER,
  PersonalInfo, 
  EducationEntry, 
  WorkExperienceEntry, 
  ProjectEntry, 
  ActivityEntry, 
  AdditionalInfo,
  CharacterReferenceEntry,
  CustomSection,
  CustomFieldDefinition,
  CustomSectionEntry
} from '../types/resume';
import { initialResume } from '../data/initialResume';
import { emptyResume } from '../data/emptyResume';
import { generateId } from '../utils/idGenerator';
import { PaperSizeId, isValidPaperSizeId } from '../utils/paperSize';
import { sanitizePhotoDataUrl } from '../utils/photoUtils';

const STORAGE_KEY = 'visual_resume_builder_data_v2';
const THEME_STORAGE_KEY = 'resume_builder_theme';
const TEMPLATE_STORAGE_KEY = 'resume_builder_template_v1';
const PAPER_SIZE_STORAGE_KEY = 'resume_builder_paper_size_v1';
const ALLOWED_WORDS_STORAGE_KEY = 'resume_builder_allowed_words_v1';

const VALID_TEMPLATE_IDS = new Set<TemplateId>(['developer', 'professional-standard']);

export const isValidTemplateId = (id: unknown): id is TemplateId =>
  typeof id === 'string' && VALID_TEMPLATE_IDS.has(id as TemplateId);

interface HistoryState {
  past: ResumeData[];
  future: ResumeData[];
}

interface ResumeStoreState {
  // Resume Data
  resumeData: ResumeData;
  history: HistoryState;
  
  // Save & History Status
  isSaved: boolean;
  canUndo: boolean;
  canRedo: boolean;
  
  // UI States
  activeTemplateId: TemplateId;
  paperSize: PaperSizeId;
  allowedWords: string[];
  allowValidationWord: (word: string) => void;
  zoomLevel: number;
  focusMode: boolean;
  theme: 'light' | 'dark';
  activeMobileTab: 'editor' | 'preview';
  exportModalOpen: boolean;
  
  // History Actions
  undo: () => void;
  redo: () => void;
  recordHistory: () => void;
  
  // Document Actions
  setActiveTemplate: (templateId: TemplateId) => void;
  setPaperSize: (paperSize: PaperSizeId) => void;
  resetToSample: () => void;
  clearAll: () => void;
  loadResume: (data: ResumeData) => void;
  
  // Section Ordering
  reorderSections: (startIndex: number, endIndex: number) => void;
  setSectionOrder: (order: SectionId[]) => void;
  
  // Section Specific Actions
  setPersonalInfo: (info: Partial<PersonalInfo>, immediateHistory?: boolean) => void;
  
  // Education
  addEducation: (entry?: Partial<EducationEntry>) => void;
  updateEducation: (id: string, entry: Partial<EducationEntry>) => void;
  deleteEducation: (id: string) => void;
  duplicateEducation: (id: string) => void;
  reorderEducation: (startIndex: number, endIndex: number) => void;
  clearEducation: () => void;
  
  // Work Experience
  addWorkExperience: (entry?: Partial<WorkExperienceEntry>) => void;
  updateWorkExperience: (id: string, entry: Partial<WorkExperienceEntry>) => void;
  deleteWorkExperience: (id: string) => void;
  duplicateWorkExperience: (id: string) => void;
  reorderWorkExperience: (startIndex: number, endIndex: number) => void;
  clearWorkExperience: () => void;
  
  // Projects
  addProject: (entry?: Partial<ProjectEntry>) => void;
  updateProject: (id: string, entry: Partial<ProjectEntry>) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => void;
  reorderProjects: (startIndex: number, endIndex: number) => void;
  clearProjects: () => void;
  
  // Activities
  addActivity: (entry?: Partial<ActivityEntry>) => void;
  updateActivity: (id: string, entry: Partial<ActivityEntry>) => void;
  deleteActivity: (id: string) => void;
  duplicateActivity: (id: string) => void;
  reorderActivities: (startIndex: number, endIndex: number) => void;
  clearActivities: () => void;
  
  // Additional
  setAdditional: (info: Partial<AdditionalInfo>) => void;

  // Character References
  addCharacterReference: (entry?: Partial<CharacterReferenceEntry>) => void;
  updateCharacterReference: (id: string, entry: Partial<CharacterReferenceEntry>) => void;
  deleteCharacterReference: (id: string) => void;
  duplicateCharacterReference: (id: string) => void;
  reorderCharacterReferences: (startIndex: number, endIndex: number) => void;
  clearCharacterReferences: () => void;
  
  // Universal Custom Section Actions
  addCustomSection: (data: { title: string; fields: CustomFieldDefinition[]; defaultEntry?: Record<string, string | string[]> }) => string;
  updateCustomSection: (sectionId: string, updates: Partial<Pick<CustomSection, 'title' | 'fields'>>) => void;
  deleteCustomSection: (sectionId: string) => void;
  addCustomSectionEntry: (sectionId: string, values?: Record<string, string | string[]>) => void;
  updateCustomSectionEntry: (sectionId: string, entryId: string, values: Record<string, string | string[]>) => void;
  deleteCustomSectionEntry: (sectionId: string, entryId: string) => void;
  duplicateCustomSectionEntry: (sectionId: string, entryId: string) => void;
  reorderCustomSectionEntries: (sectionId: string, startIndex: number, endIndex: number) => void;
  clearCustomSectionEntries: (sectionId: string) => void;
  
  // UI Controls
  setZoomLevel: (zoom: number | ((prev: number) => number)) => void;
  toggleFocusMode: (value?: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setActiveMobileTab: (tab: 'editor' | 'preview') => void;
  setExportModalOpen: (open: boolean) => void;
  importModalOpen: boolean;
  setImportModalOpen: (open: boolean) => void;
  importResume: (data: ResumeData, templateId?: string, paperSize?: string) => void;
}

// Load initial state from local storage or fallback
const getInitialResumeData = (): ResumeData => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.personalInfo) {
          if (!parsed.sectionOrder || !Array.isArray(parsed.sectionOrder)) {
            parsed.sectionOrder = [...DEFAULT_SECTION_ORDER];
          }
          if (!parsed.customSections || typeof parsed.customSections !== 'object') {
            parsed.customSections = {};
          }
          if (parsed.personalInfo.photoDataUrl !== undefined) {
            const safePhoto = sanitizePhotoDataUrl(parsed.personalInfo.photoDataUrl);
            if (safePhoto) {
              parsed.personalInfo.photoDataUrl = safePhoto;
            } else {
              delete parsed.personalInfo.photoDataUrl;
            }
          }
          return parsed;
        }
      }
    }
  } catch (e) {
    console.error('Failed to load resume from localStorage:', e);
  }
  return initialResume;
};

const getInitialTemplateId = (): TemplateId => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem(TEMPLATE_STORAGE_KEY);
      if (isValidTemplateId(saved)) {
        return saved;
      }
    }
  } catch (e) {
    // fallback
  }
  return 'developer';
};

const getInitialPaperSize = (): PaperSizeId => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem(PAPER_SIZE_STORAGE_KEY);
      if (isValidPaperSizeId(saved)) {
        return saved;
      }
    }
  } catch (e) {
    // fallback
  }
  return 'a4';
};

const getInitialTheme = (): 'light' | 'dark' => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as 'light' | 'dark' | null;
      if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
      }
    }
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch (e) {
    // fallback
  }
  return 'light';
};

// Debounce helper for saving & text changes history
let historyDebounceTimeout: any = null;
let saveDebounceTimeout: any = null;
let snapshotBeforeTyping: ResumeData | null = null;

const persistToStorage = (data: ResumeData) => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  clearTimeout(saveDebounceTimeout);
  saveDebounceTimeout = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, 300);
};

const persistTemplateToStorage = (templateId: TemplateId) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(TEMPLATE_STORAGE_KEY, templateId);
    }
  } catch (e) {
    console.error('Failed to save template selection to localStorage', e);
  }
};

const persistPaperSizeToStorage = (paperSize: PaperSizeId) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(PAPER_SIZE_STORAGE_KEY, paperSize);
    }
  } catch (e) {
    console.error('Failed to save paper size to localStorage', e);
  }
};

const ensureProfessionalStandardSections = (data: ResumeData): ResumeData => {
  const currentOrder = data.sectionOrder || [...DEFAULT_SECTION_ORDER];
  const hasReferencesSection = currentOrder.includes('characterReferences');
  const existingRefs = data.characterReferences;

  if (hasReferencesSection && Array.isArray(existingRefs)) {
    return data;
  }

  const nextOrder = hasReferencesSection
    ? currentOrder
    : [...currentOrder, 'characterReferences'];

  let nextRefs: CharacterReferenceEntry[];
  if (Array.isArray(existingRefs) && existingRefs.length > 0) {
    nextRefs = existingRefs;
  } else if (!hasReferencesSection) {
    // First-time switch on an existing resume without pre-seeded references:
    // add one blank entry card ready to fill.
    nextRefs = [
      {
        id: generateId('ref'),
        fullName: '',
        position: '',
        company: '',
        phone: '',
        email: '',
        relationship: '',
      },
    ];
  } else {
    nextRefs = [];
  }

  return {
    ...data,
    sectionOrder: nextOrder,
    characterReferences: nextRefs,
  };
};

const getInitialAllowedWords = (): string[] => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem(ALLOWED_WORDS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((w): w is string => typeof w === 'string' && w.trim().length > 0).slice(0, 200);
        }
      }
    }
  } catch {
    // fallback
  }
  return [];
};

const persistAllowedWordsToStorage = (words: string[]) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(ALLOWED_WORDS_STORAGE_KEY, JSON.stringify(words));
    }
  } catch (e) {
    console.error('Failed to save allowed words to localStorage', e);
  }
};

export const useResumeStore = create<ResumeStoreState>((set, get) => {
  const rawInitialData = getInitialResumeData();
  const initialTemplateId = getInitialTemplateId();
  const initialPaperSize = getInitialPaperSize();
  const initialAllowedWords = getInitialAllowedWords();
  const initialData =
    initialTemplateId === 'professional-standard'
      ? ensureProfessionalStandardSections(rawInitialData)
      : rawInitialData;
  const initialTheme = getInitialTheme();

  const helperWithHistory = (
    updater: (prev: ResumeData) => ResumeData,
    immediateHistory = false
  ) => {
    const state = get();
    const current = state.resumeData;
    const next = updater(current);

    persistToStorage(next);

    if (immediateHistory) {
      clearTimeout(historyDebounceTimeout);
      snapshotBeforeTyping = null;
      set({
        resumeData: next,
        history: {
          past: [...state.history.past.slice(-25), current],
          future: [],
        },
        canUndo: true,
        canRedo: false,
        isSaved: true,
      });
      return;
    }

    // Debounced history for typing
    if (!snapshotBeforeTyping) {
      snapshotBeforeTyping = current;
    }

    clearTimeout(historyDebounceTimeout);
    historyDebounceTimeout = setTimeout(() => {
      if (snapshotBeforeTyping) {
        const pastSnapshot = snapshotBeforeTyping;
        snapshotBeforeTyping = null;
        set((s) => ({
          history: {
            past: [...s.history.past.slice(-25), pastSnapshot],
            future: [],
          },
          canUndo: true,
          canRedo: false,
        }));
      }
    }, 800);

    set({
      resumeData: next,
      isSaved: true,
    });
  };

  return {
    resumeData: initialData,
    history: {
      past: [],
      future: [],
    },
    isSaved: true,
    canUndo: false,
    canRedo: false,
    activeTemplateId: initialTemplateId,
    paperSize: initialPaperSize,
    allowedWords: initialAllowedWords,
    zoomLevel: 1,
    focusMode: false,
    theme: initialTheme,
    activeMobileTab: 'editor',
    exportModalOpen: false,
    importModalOpen: false,

    setActiveTemplate: (templateId: TemplateId) => {
      persistTemplateToStorage(templateId);
      const current = get().resumeData;
      if (templateId === 'professional-standard') {
        const nextData = ensureProfessionalStandardSections(current);
        if (nextData !== current) {
          persistToStorage(nextData);
          set({ activeTemplateId: templateId, resumeData: nextData });
          return;
        }
      }
      set({ activeTemplateId: templateId });
    },

    setPaperSize: (paperSize: PaperSizeId) => {
      persistPaperSizeToStorage(paperSize);
      set({ paperSize });
    },

    allowValidationWord: (word: string) => {
      const cleaned = word.trim();
      if (!cleaned) return;
      const lower = cleaned.toLowerCase();
      const current = get().allowedWords;
      if (current.some((w) => w.toLowerCase() === lower)) return;
      const next = [...current.slice(-199), cleaned];
      persistAllowedWordsToStorage(next);
      set({ allowedWords: next });
    },

    importResume: (data: ResumeData, templateId?: string, paperSize?: string) => {
      const resolvedTemplate: TemplateId | undefined = isValidTemplateId(templateId)
        ? templateId
        : undefined;
      const resolvedPaperSize: PaperSizeId | undefined = isValidPaperSizeId(paperSize)
        ? paperSize
        : undefined;
      const cloned: ResumeData = JSON.parse(JSON.stringify(data));
      if (cloned.personalInfo?.photoDataUrl !== undefined) {
        const safePhoto = sanitizePhotoDataUrl(cloned.personalInfo.photoDataUrl);
        if (safePhoto) cloned.personalInfo.photoDataUrl = safePhoto;
        else delete cloned.personalInfo.photoDataUrl;
      }
      const finalData =
        (resolvedTemplate || get().activeTemplateId) === 'professional-standard'
          ? ensureProfessionalStandardSections(cloned)
          : cloned;

      if (resolvedTemplate) {
        persistTemplateToStorage(resolvedTemplate);
        set({ activeTemplateId: resolvedTemplate });
      }
      if (resolvedPaperSize) {
        persistPaperSizeToStorage(resolvedPaperSize);
        set({ paperSize: resolvedPaperSize });
      }
      helperWithHistory(() => finalData, true);
    },

    setImportModalOpen: (open: boolean) => {
      set({ importModalOpen: open });
    },

    recordHistory: () => {
      const state = get();
      if (snapshotBeforeTyping) {
        const pastSnapshot = snapshotBeforeTyping;
        snapshotBeforeTyping = null;
        set({
          history: {
            past: [...state.history.past.slice(-25), pastSnapshot],
            future: [],
          },
          canUndo: true,
          canRedo: false,
        });
      }
    },

    undo: () => {
      const { past, future } = get().history;
      if (past.length === 0) return;

      clearTimeout(historyDebounceTimeout);
      snapshotBeforeTyping = null;

      const previous = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);
      const current = get().resumeData;

      persistToStorage(previous);

      set({
        resumeData: previous,
        history: {
          past: newPast,
          future: [current, ...future.slice(0, 25)],
        },
        canUndo: newPast.length > 0,
        canRedo: true,
      });
    },

    redo: () => {
      const { past, future } = get().history;
      if (future.length === 0) return;

      clearTimeout(historyDebounceTimeout);
      snapshotBeforeTyping = null;

      const next = future[0];
      const newFuture = future.slice(1);
      const current = get().resumeData;

      persistToStorage(next);

      set({
        resumeData: next,
        history: {
          past: [...past, current],
          future: newFuture,
        },
        canUndo: true,
        canRedo: newFuture.length > 0,
      });
    },

    resetToSample: () => {
      const isPro = get().activeTemplateId === 'professional-standard';
      helperWithHistory(() => {
        const sample: ResumeData = JSON.parse(JSON.stringify(initialResume));
        if (isPro) {
          sample.sectionOrder = [...PROFESSIONAL_STANDARD_SECTION_ORDER];
        }
        return sample;
      }, true);
    },

    clearAll: () => {
      const isPro = get().activeTemplateId === 'professional-standard';
      helperWithHistory(() => {
        const blank: ResumeData = JSON.parse(JSON.stringify(emptyResume));
        if (isPro) {
          blank.sectionOrder = [...PROFESSIONAL_STANDARD_SECTION_ORDER];
        }
        return blank;
      }, true);
    },

    loadResume: (data: ResumeData) => {
      const cloned: ResumeData = JSON.parse(JSON.stringify(data));
      if (cloned.personalInfo?.photoDataUrl !== undefined) {
        const safePhoto = sanitizePhotoDataUrl(cloned.personalInfo.photoDataUrl);
        if (safePhoto) cloned.personalInfo.photoDataUrl = safePhoto;
        else delete cloned.personalInfo.photoDataUrl;
      }
      helperWithHistory(() => cloned, true);
    },

    // Section Order Reordering (Body sections reordered; personal info fixed at top)
    reorderSections: (startIndex: number, endIndex: number) => {
      helperWithHistory((prev) => {
        const prevOrder = prev.sectionOrder || DEFAULT_SECTION_ORDER;
        const bodyOrder = prevOrder.filter((id) => id !== 'personal');
        const [removed] = bodyOrder.splice(startIndex, 1);
        bodyOrder.splice(endIndex, 0, removed);
        return {
          ...prev,
          sectionOrder: ['personal', ...bodyOrder],
        };
      }, true);
    },

    setSectionOrder: (order: SectionId[]) => {
      helperWithHistory((prev) => ({
        ...prev,
        sectionOrder: order,
      }), true);
    },

    // Personal Info
    setPersonalInfo: (info: Partial<PersonalInfo>, immediateHistory = false) => {
      helperWithHistory((prev) => ({
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          ...info,
        },
      }), immediateHistory);
    },

    // Education
    addEducation: (entry) => {
      const newEntry: EducationEntry = {
        id: generateId('edu'),
        institution: '',
        location: '',
        degree: '',
        year: '',
        ...entry,
      };
      helperWithHistory((prev) => ({
        ...prev,
        education: [newEntry, ...prev.education],
      }), true);
    },

    updateEducation: (id, entry) => {
      helperWithHistory((prev) => ({
        ...prev,
        education: prev.education.map((item) =>
          item.id === id ? { ...item, ...entry } : item
        ),
      }));
    },

    deleteEducation: (id) => {
      helperWithHistory((prev) => ({
        ...prev,
        education: prev.education.filter((item) => item.id !== id),
      }), true);
    },

    duplicateEducation: (id) => {
      helperWithHistory((prev) => {
        const index = prev.education.findIndex((item) => item.id === id);
        if (index === -1) return prev;
        const item = prev.education[index];
        const duplicated: EducationEntry = {
          ...item,
          id: generateId('edu'),
          institution: `${item.institution} (Copy)`,
        };
        const next = [...prev.education];
        next.splice(index + 1, 0, duplicated);
        return { ...prev, education: next };
      }, true);
    },

    reorderEducation: (startIndex, endIndex) => {
      helperWithHistory((prev) => {
        const next = [...prev.education];
        const [removed] = next.splice(startIndex, 1);
        next.splice(endIndex, 0, removed);
        return { ...prev, education: next };
      }, true);
    },

    clearEducation: () => {
      helperWithHistory((prev) => ({ ...prev, education: [] }), true);
    },

    // Work Experience
    addWorkExperience: (entry) => {
      const newEntry: WorkExperienceEntry = {
        id: generateId('work'),
        company: '',
        location: '',
        position: '',
        startDate: '',
        endDate: '',
        highlights: [''],
        ...entry,
      };
      helperWithHistory((prev) => ({
        ...prev,
        workExperience: [newEntry, ...prev.workExperience],
      }), true);
    },

    updateWorkExperience: (id, entry) => {
      helperWithHistory((prev) => ({
        ...prev,
        workExperience: prev.workExperience.map((item) =>
          item.id === id ? { ...item, ...entry } : item
        ),
      }));
    },

    deleteWorkExperience: (id) => {
      helperWithHistory((prev) => ({
        ...prev,
        workExperience: prev.workExperience.filter((item) => item.id !== id),
      }), true);
    },

    duplicateWorkExperience: (id) => {
      helperWithHistory((prev) => {
        const index = prev.workExperience.findIndex((item) => item.id === id);
        if (index === -1) return prev;
        const item = prev.workExperience[index];
        const duplicated: WorkExperienceEntry = {
          ...item,
          id: generateId('work'),
          company: `${item.company} (Copy)`,
          highlights: [...item.highlights],
        };
        const next = [...prev.workExperience];
        next.splice(index + 1, 0, duplicated);
        return { ...prev, workExperience: next };
      }, true);
    },

    reorderWorkExperience: (startIndex, endIndex) => {
      helperWithHistory((prev) => {
        const next = [...prev.workExperience];
        const [removed] = next.splice(startIndex, 1);
        next.splice(endIndex, 0, removed);
        return { ...prev, workExperience: next };
      }, true);
    },

    clearWorkExperience: () => {
      helperWithHistory((prev) => ({ ...prev, workExperience: [] }), true);
    },

    // Projects
    addProject: (entry) => {
      const newEntry: ProjectEntry = {
        id: generateId('proj'),
        name: '',
        year: '',
        highlights: [''],
        ...entry,
      };
      helperWithHistory((prev) => ({
        ...prev,
        projects: [newEntry, ...prev.projects],
      }), true);
    },

    updateProject: (id, entry) => {
      helperWithHistory((prev) => ({
        ...prev,
        projects: prev.projects.map((item) =>
          item.id === id ? { ...item, ...entry } : item
        ),
      }));
    },

    deleteProject: (id) => {
      helperWithHistory((prev) => ({
        ...prev,
        projects: prev.projects.filter((item) => item.id !== id),
      }), true);
    },

    duplicateProject: (id) => {
      helperWithHistory((prev) => {
        const index = prev.projects.findIndex((item) => item.id === id);
        if (index === -1) return prev;
        const item = prev.projects[index];
        const duplicated: ProjectEntry = {
          ...item,
          id: generateId('proj'),
          name: `${item.name} (Copy)`,
          highlights: [...item.highlights],
        };
        const next = [...prev.projects];
        next.splice(index + 1, 0, duplicated);
        return { ...prev, projects: next };
      }, true);
    },

    reorderProjects: (startIndex, endIndex) => {
      helperWithHistory((prev) => {
        const next = [...prev.projects];
        const [removed] = next.splice(startIndex, 1);
        next.splice(endIndex, 0, removed);
        return { ...prev, projects: next };
      }, true);
    },

    clearProjects: () => {
      helperWithHistory((prev) => ({ ...prev, projects: [] }), true);
    },

    // Activities
    addActivity: (entry) => {
      const newEntry: ActivityEntry = {
        id: generateId('act'),
        organization: '',
        location: '',
        role: '',
        startDate: '',
        endDate: '',
        highlights: [''],
        ...entry,
      };
      helperWithHistory((prev) => ({
        ...prev,
        activities: [newEntry, ...prev.activities],
      }), true);
    },

    updateActivity: (id, entry) => {
      helperWithHistory((prev) => ({
        ...prev,
        activities: prev.activities.map((item) =>
          item.id === id ? { ...item, ...entry } : item
        ),
      }));
    },

    deleteActivity: (id) => {
      helperWithHistory((prev) => ({
        ...prev,
        activities: prev.activities.filter((item) => item.id !== id),
      }), true);
    },

    duplicateActivity: (id) => {
      helperWithHistory((prev) => {
        const index = prev.activities.findIndex((item) => item.id === id);
        if (index === -1) return prev;
        const item = prev.activities[index];
        const duplicated: ActivityEntry = {
          ...item,
          id: generateId('act'),
          organization: `${item.organization} (Copy)`,
          highlights: [...item.highlights],
        };
        const next = [...prev.activities];
        next.splice(index + 1, 0, duplicated);
        return { ...prev, activities: next };
      }, true);
    },

    reorderActivities: (startIndex, endIndex) => {
      helperWithHistory((prev) => {
        const next = [...prev.activities];
        const [removed] = next.splice(startIndex, 1);
        next.splice(endIndex, 0, removed);
        return { ...prev, activities: next };
      }, true);
    },

    clearActivities: () => {
      helperWithHistory((prev) => ({ ...prev, activities: [] }), true);
    },

    // Additional
    setAdditional: (info) => {
      helperWithHistory((prev) => ({
        ...prev,
        additional: {
          ...prev.additional,
          ...info,
        },
      }));
    },

    // Character References
    addCharacterReference: (entry) => {
      const newEntry: CharacterReferenceEntry = {
        id: generateId('ref'),
        fullName: '',
        position: '',
        company: '',
        phone: '',
        email: '',
        relationship: '',
        ...entry,
      };
      helperWithHistory((prev) => ({
        ...prev,
        characterReferences: [...(prev.characterReferences || []), newEntry],
      }), true);
    },

    updateCharacterReference: (id, entry) => {
      helperWithHistory((prev) => ({
        ...prev,
        characterReferences: (prev.characterReferences || []).map((item) =>
          item.id === id ? { ...item, ...entry } : item
        ),
      }));
    },

    deleteCharacterReference: (id) => {
      helperWithHistory((prev) => ({
        ...prev,
        characterReferences: (prev.characterReferences || []).filter((item) => item.id !== id),
      }), true);
    },

    duplicateCharacterReference: (id) => {
      helperWithHistory((prev) => {
        const list = prev.characterReferences || [];
        const index = list.findIndex((item) => item.id === id);
        if (index === -1) return prev;
        const item = list[index];
        const duplicated: CharacterReferenceEntry = {
          ...item,
          id: generateId('ref'),
          fullName: item.fullName ? `${item.fullName} (Copy)` : '',
        };
        const next = [...list];
        next.splice(index + 1, 0, duplicated);
        return { ...prev, characterReferences: next };
      }, true);
    },

    reorderCharacterReferences: (startIndex, endIndex) => {
      helperWithHistory((prev) => {
        const next = [...(prev.characterReferences || [])];
        const [removed] = next.splice(startIndex, 1);
        next.splice(endIndex, 0, removed);
        return { ...prev, characterReferences: next };
      }, true);
    },

    clearCharacterReferences: () => {
      helperWithHistory((prev) => ({ ...prev, characterReferences: [] }), true);
    },

    // ==========================================
    // Universal Custom Section Actions
    // ==========================================
    addCustomSection: ({ title, fields, defaultEntry }) => {
      const customId = `custom:${generateId('sec')}`;
      const firstEntry: CustomSectionEntry = {
        id: generateId('entry'),
        values: defaultEntry || {},
      };

      const newSection: CustomSection = {
        id: customId,
        type: 'custom',
        title: title || 'Custom Section',
        fields: fields && fields.length > 0 ? fields : [
          { id: 'title', label: 'Title', type: 'text' },
          { id: 'description', label: 'Description', type: 'textarea' }
        ],
        entries: [firstEntry],
      };

      helperWithHistory((prev) => {
        const prevCustom = prev.customSections || {};
        const prevOrder = prev.sectionOrder || DEFAULT_SECTION_ORDER;
        return {
          ...prev,
          customSections: {
            ...prevCustom,
            [customId]: newSection,
          },
          sectionOrder: [...prevOrder, customId],
        };
      }, true);

      return customId;
    },

    updateCustomSection: (sectionId, updates) => {
      helperWithHistory((prev) => {
        const current = prev.customSections?.[sectionId];
        if (!current) return prev;
        return {
          ...prev,
          customSections: {
            ...prev.customSections,
            [sectionId]: {
              ...current,
              ...updates,
            },
          },
        };
      });
    },

    deleteCustomSection: (sectionId) => {
      helperWithHistory((prev) => {
        const nextCustom = { ...(prev.customSections || {}) };
        delete nextCustom[sectionId];
        const nextOrder = (prev.sectionOrder || DEFAULT_SECTION_ORDER).filter(
          (id) => id !== sectionId
        );
        return {
          ...prev,
          customSections: nextCustom,
          sectionOrder: nextOrder,
        };
      }, true);
    },

    addCustomSectionEntry: (sectionId, values = {}) => {
      const newEntry: CustomSectionEntry = {
        id: generateId('entry'),
        values,
      };
      helperWithHistory((prev) => {
        const current = prev.customSections?.[sectionId];
        if (!current) return prev;
        return {
          ...prev,
          customSections: {
            ...prev.customSections,
            [sectionId]: {
              ...current,
              entries: [...current.entries, newEntry],
            },
          },
        };
      }, true);
    },

    updateCustomSectionEntry: (sectionId, entryId, values) => {
      helperWithHistory((prev) => {
        const current = prev.customSections?.[sectionId];
        if (!current) return prev;
        return {
          ...prev,
          customSections: {
            ...prev.customSections,
            [sectionId]: {
              ...current,
              entries: current.entries.map((entry) =>
                entry.id === entryId ? { ...entry, values: { ...entry.values, ...values } } : entry
              ),
            },
          },
        };
      });
    },

    deleteCustomSectionEntry: (sectionId, entryId) => {
      helperWithHistory((prev) => {
        const current = prev.customSections?.[sectionId];
        if (!current) return prev;
        return {
          ...prev,
          customSections: {
            ...prev.customSections,
            [sectionId]: {
              ...current,
              entries: current.entries.filter((entry) => entry.id !== entryId),
            },
          },
        };
      }, true);
    },

    duplicateCustomSectionEntry: (sectionId, entryId) => {
      helperWithHistory((prev) => {
        const current = prev.customSections?.[sectionId];
        if (!current) return prev;
        const index = current.entries.findIndex((e) => e.id === entryId);
        if (index === -1) return prev;
        const entry = current.entries[index];
        const duplicated: CustomSectionEntry = {
          id: generateId('entry'),
          values: JSON.parse(JSON.stringify(entry.values)),
        };
        const nextEntries = [...current.entries];
        nextEntries.splice(index + 1, 0, duplicated);
        return {
          ...prev,
          customSections: {
            ...prev.customSections,
            [sectionId]: {
              ...current,
              entries: nextEntries,
            },
          },
        };
      }, true);
    },

    reorderCustomSectionEntries: (sectionId, startIndex, endIndex) => {
      helperWithHistory((prev) => {
        const current = prev.customSections?.[sectionId];
        if (!current) return prev;
        const nextEntries = [...current.entries];
        const [removed] = nextEntries.splice(startIndex, 1);
        nextEntries.splice(endIndex, 0, removed);
        return {
          ...prev,
          customSections: {
            ...prev.customSections,
            [sectionId]: {
              ...current,
              entries: nextEntries,
            },
          },
        };
      }, true);
    },

    clearCustomSectionEntries: (sectionId) => {
      helperWithHistory((prev) => {
        const current = prev.customSections?.[sectionId];
        if (!current) return prev;
        return {
          ...prev,
          customSections: {
            ...prev.customSections,
            [sectionId]: {
              ...current,
              entries: [],
            },
          },
        };
      }, true);
    },

    // UI
    setZoomLevel: (zoom) => {
      set((state) => ({
        zoomLevel: typeof zoom === 'function' ? zoom(state.zoomLevel) : zoom,
      }));
    },

    toggleFocusMode: (value) => {
      set((state) => ({
        focusMode: value !== undefined ? value : !state.focusMode,
      }));
    },

    setTheme: (theme) => {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem(THEME_STORAGE_KEY, theme);
        }
        if (typeof document !== 'undefined') {
          if (theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
      } catch (e) {}
      set({ theme });
    },

    toggleTheme: () => {
      const nextTheme = get().theme === 'light' ? 'dark' : 'light';
      get().setTheme(nextTheme);
    },

    setActiveMobileTab: (tab) => {
      set({ activeMobileTab: tab });
    },

    setExportModalOpen: (open) => {
      set({ exportModalOpen: open });
    },
  };
});
