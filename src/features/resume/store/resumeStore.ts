import { create } from 'zustand';
import { 
  ResumeData, 
  SectionId,
  DEFAULT_SECTION_ORDER,
  PersonalInfo, 
  EducationEntry, 
  WorkExperienceEntry, 
  ProjectEntry, 
  ActivityEntry, 
  AdditionalInfo,
  CustomSection,
  CustomFieldDefinition,
  CustomSectionEntry
} from '../types/resume';
import { initialResume } from '../data/initialResume';
import { emptyResume } from '../data/emptyResume';
import { generateId } from '../utils/idGenerator';

const STORAGE_KEY = 'visual_resume_builder_data_v2';
const THEME_STORAGE_KEY = 'resume_builder_theme';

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
  resetToSample: () => void;
  clearAll: () => void;
  loadResume: (data: ResumeData) => void;
  
  // Section Ordering
  reorderSections: (startIndex: number, endIndex: number) => void;
  setSectionOrder: (order: SectionId[]) => void;
  
  // Section Specific Actions
  setPersonalInfo: (info: Partial<PersonalInfo>) => void;
  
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
  importResume: (data: ResumeData) => void;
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
          return parsed;
        }
      }
    }
  } catch (e) {
    console.error('Failed to load resume from localStorage:', e);
  }
  return initialResume;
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

export const useResumeStore = create<ResumeStoreState>((set, get) => {
  const initialData = getInitialResumeData();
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
    zoomLevel: 1,
    focusMode: false,
    theme: initialTheme,
    activeMobileTab: 'editor',
    exportModalOpen: false,
    importModalOpen: false,

    importResume: (data: ResumeData) => {
      helperWithHistory(() => JSON.parse(JSON.stringify(data)), true);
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
      helperWithHistory(() => JSON.parse(JSON.stringify(initialResume)), true);
    },

    clearAll: () => {
      helperWithHistory(() => JSON.parse(JSON.stringify(emptyResume)), true);
    },

    loadResume: (data: ResumeData) => {
      helperWithHistory(() => JSON.parse(JSON.stringify(data)), true);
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
    setPersonalInfo: (info: Partial<PersonalInfo>) => {
      helperWithHistory((prev) => ({
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          ...info,
        },
      }));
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
