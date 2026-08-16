import React, { useState, useEffect } from 'react';
import { useResumeStore } from './features/resume/store/resumeStore';
import { EditorHeader } from './components/editor/EditorHeader';
import { EditorWorkspace } from './components/editor/EditorWorkspace';
import { ResumePreviewContainer } from './components/preview/ResumePreviewContainer';
import { FocusPreview } from './components/preview/FocusPreview';
import { ExportModal } from './components/export/ExportModal';
import { ResumeImportModal } from './components/importer/ResumeImportModal';
import { JobMatchModal } from './components/jobMatch/JobMatchModal';
import { LandingPage } from './landing/LandingPage';
import { usePageSeo } from './seo/usePageSeo';
import { Edit3, Eye } from 'lucide-react';

export type AppRoute = 'landing' | 'editor';

export const App: React.FC = () => {
  const { 
    theme, 
    focusMode, 
    activeMobileTab, 
    setActiveMobileTab,
    importModalOpen,
    setImportModalOpen,
  } = useResumeStore();

  // Detect initial route from URL path or hash
  const getInitialRoute = (): AppRoute => {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname;
      const hash = window.location.hash;
      if (pathname === '/editor' || hash === '#/editor' || hash === '#editor') {
        return 'editor';
      }
    }
    return 'landing';
  };

  const [route, setRoute] = useState<AppRoute>(getInitialRoute);

  // Synchronize SEO tags, robots directives (index vs noindex), and JSON-LD
  usePageSeo(route);

  const navigateTo = (newRoute: AppRoute) => {
    setRoute(newRoute);
    if (typeof window !== 'undefined') {
      const path = newRoute === 'editor' ? '/editor' : '/';
      window.history.pushState({ route: newRoute }, '', path);
      window.scrollTo(0, 0);
    }
  };

  // Listen to browser popstate (Back / Forward navigation)
  useEffect(() => {
    const handlePopState = () => {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      if (currentPath === '/editor' || currentHash === '#/editor' || currentHash === '#editor') {
        setRoute('editor');
      } else {
        setRoute('landing');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Synchronize dark theme class on document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Route 1: Public Marketing Landing Page
  if (route === 'landing') {
    return (
      <>
        <LandingPage onOpenEditor={() => navigateTo('editor')} />
        <ResumeImportModal
          isOpen={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          onSuccess={() => navigateTo('editor')}
        />
      </>
    );
  }

  // Route 2: Full Resume Editor Workspace
  return (
    <div className="h-[100dvh] w-full flex flex-col bg-background text-ink overflow-hidden box-border">
      {/* Top Header Toolbar */}
      <EditorHeader onNavigateHome={() => navigateTo('landing')} />

      {/* Main Workspace Area */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative min-h-0 w-full">
        {/* Mobile & Tablet Tab Switcher (< lg breakpoint / < 1024px) */}
        <div className="lg:hidden flex items-center justify-center border-b border-gray-200 bg-background/95 backdrop-blur px-3 py-2 gap-2 select-none shrink-0 z-20 w-full">
          <div className="flex items-center w-full max-w-md bg-gray-100/80 dark:bg-gray-800/60 p-0.5 rounded-lg border border-gray-200/60">
            <button
              type="button"
              onClick={() => setActiveMobileTab('editor')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-medium font-mono uppercase tracking-wider transition-all duration-150 ${
                activeMobileTab === 'editor'
                  ? 'bg-background text-ink shadow-sm font-semibold'
                  : 'text-gray-500 hover:text-ink'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              Editor
            </button>
            <button
              type="button"
              onClick={() => setActiveMobileTab('preview')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-medium font-mono uppercase tracking-wider transition-all duration-150 ${
                activeMobileTab === 'preview'
                  ? 'bg-background text-ink shadow-sm font-semibold'
                  : 'text-gray-500 hover:text-ink'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              A4 Preview
            </button>
          </div>
        </div>

        {/* Left Panel: Editor Workspace */}
        <div
          className={`flex-1 lg:flex-none lg:w-[440px] xl:w-[500px] 2xl:w-[540px] lg:max-w-[45vw] h-full overflow-y-auto border-r border-gray-200 bg-background transition-all duration-150 ${
            activeMobileTab === 'editor' ? 'block' : 'hidden lg:block'
          }`}
        >
          <EditorWorkspace />
        </div>

        {/* Right Panel: Live A4 Resume Preview */}
        <div
          className={`flex-1 h-full overflow-hidden bg-gray-50/40 dark:bg-gray-900/20 ${
            activeMobileTab === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <ResumePreviewContainer />
        </div>
      </main>

      {/* Focus Preview Overlay */}
      {focusMode && <FocusPreview />}

      {/* Export Modal Dialog */}
      <ExportModal />

      {/* Resume Importer Modal */}
      <ResumeImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />

      {/* Job Match Gemini AI Modal */}
      <JobMatchModal />
    </div>
  );
};

export default App;
