import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { ResumeData, ResumeSection } from '@shared/schema';

interface ResumeContextType {
  resumeData: ResumeData;
  updateResumeData: (data: Partial<ResumeData>) => void;
  updateSection: (sectionId: string, updates: Partial<ResumeSection>) => void;
  addSection: (section: ResumeSection) => void;
  deleteSection: (sectionId: string) => void;
  reorderSections: (sections: ResumeSection[]) => void;
  exportToJSON: () => void;
  importFromJSON: (file: File) => Promise<void>;
}

const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

const defaultResumeData: ResumeData = {
  personalInfo: {
    name: '',
    title: '',
  },
  theme: 'classic',
  sections: [],
};

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    const stored = localStorage.getItem('resumeData');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return defaultResumeData;
      }
    }
    return defaultResumeData;
  });

  useEffect(() => {
    localStorage.setItem('resumeData', JSON.stringify(resumeData));
  }, [resumeData]);

  const updateResumeData = (data: Partial<ResumeData>) => {
    setResumeData(prev => ({ ...prev, ...data }));
  };

  const updateSection = (sectionId: string, updates: Partial<ResumeSection>) => {
    setResumeData(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId ? { ...section, ...updates } : section
      ),
    }));
  };

  const addSection = (section: ResumeSection) => {
    setResumeData(prev => ({
      ...prev,
      sections: [...prev.sections, section],
    }));
  };

  const deleteSection = (sectionId: string) => {
    setResumeData(prev => ({
      ...prev,
      sections: prev.sections.filter(section => section.id !== sectionId),
    }));
  };

  const reorderSections = (sections: ResumeSection[]) => {
    const reordered = sections.map((section, index) => ({
      ...section,
      order: index,
    }));
    setResumeData(prev => ({
      ...prev,
      sections: reordered,
    }));
  };

  const exportToJSON = () => {
    const dataStr = JSON.stringify(resumeData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `resume-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importFromJSON = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      // Validate the structure
      if (!data.personalInfo || !data.theme || !Array.isArray(data.sections)) {
        throw new Error('Invalid resume data structure');
      }
      
      // Ensure sections have required fields
      const validSections = data.sections.map((section: any) => ({
        ...section,
        id: section.id || crypto.randomUUID(),
        order: section.order ?? 0,
      }));
      
      setResumeData({
        ...defaultResumeData,
        ...data,
        sections: validSections,
      });
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Invalid JSON file. Please check the format.');
    }
  };

  return (
    <ResumeContext.Provider
      value={{
        resumeData,
        updateResumeData,
        updateSection,
        addSection,
        deleteSection,
        reorderSections,
        exportToJSON,
        importFromJSON,
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
}

export function useResume() {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error('useResume must be used within ResumeProvider');
  }
  return context;
}
