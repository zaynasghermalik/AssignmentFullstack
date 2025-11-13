import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useResume } from '@/contexts/ResumeContext';
import { Button } from '@/components/ui/button';
import { Plus, FileDown, FileUp, FileJson, FileText, Eye } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AboutSection } from './sections/AboutSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { ArticlesSection } from './sections/ArticlesSection';
import { ContactSection } from './sections/ContactSection';
import { ResumePreview } from './ResumePreview';
import type { ResumeSection } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import { useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ResumeBuilder() {
  const {
    resumeData,
    addSection,
    reorderSections,
    exportToJSON,
    importFromJSON,
    updateResumeData,
  } = useResume();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(resumeData.sections);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    reorderSections(items);
  };

  const handleAddSection = (type: ResumeSection['type']) => {
    const newSection: any = {
      id: crypto.randomUUID(),
      type,
      order: resumeData.sections.length,
    };

    switch (type) {
      case 'about':
        newSection.content = '';
        break;
      case 'experience':
        newSection.entries = [];
        break;
      case 'projects':
        newSection.githubUsername = '';
        newSection.repositories = [];
        break;
      case 'articles':
        newSection.mediumUsername = '';
        newSection.articles = [];
        break;
      case 'contact':
        newSection.info = {};
        break;
    }

    addSection(newSection);
    toast({
      title: 'Section added',
      description: `${type.charAt(0).toUpperCase() + type.slice(1)} section has been added.`,
    });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await importFromJSON(file);
      toast({
        title: 'Success',
        description: 'Resume data imported successfully!',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to import JSON file',
      });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExportPDF = async () => {
    try {
      toast({
        title: 'Generating PDF...',
        description: 'Please wait while we create your resume PDF.',
      });

      const response = await fetch('/api/export/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ resumeData }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'PDF export failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `resume-${resumeData.personalInfo.name || 'export'}.pdf`;
      link.click();
      URL.revokeObjectURL(url);

      toast({
        title: 'Success',
        description: 'PDF exported successfully!',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to export PDF',
      });
    }
  };

  const renderSection = (section: ResumeSection, provided: any) => {
    const commonProps = {
      dragHandleProps: provided.dragHandleProps,
    };

    switch (section.type) {
      case 'about':
        return <AboutSection section={section} {...commonProps} />;
      case 'experience':
        return <ExperienceSection section={section} {...commonProps} />;
      case 'projects':
        return <ProjectsSection section={section} {...commonProps} />;
      case 'articles':
        return <ArticlesSection section={section} {...commonProps} />;
      case 'contact':
        return <ContactSection section={section} {...commonProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold font-serif">Resume Builder</h1>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <ThemeToggle />
              
              <Button
                variant="outline"
                onClick={() => setShowPreview(!showPreview)}
                className="lg:hidden"
                data-testid="button-toggle-preview"
              >
                <Eye className="h-4 w-4 mr-1" />
                {showPreview ? 'Editor' : 'Preview'}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" data-testid="button-export">
                    <FileDown className="h-4 w-4 mr-1" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleExportPDF} data-testid="option-export-pdf">
                    <FileText className="h-4 w-4 mr-2" />
                    Export as PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={exportToJSON} data-testid="option-export-json">
                    <FileJson className="h-4 w-4 mr-2" />
                    Export as JSON
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                data-testid="button-import"
              >
                <FileUp className="h-4 w-4 mr-1" />
                Import
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
                data-testid="input-import-file"
              />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button data-testid="button-add-section">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Section
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => handleAddSection('about')}
                    data-testid="option-add-about"
                  >
                    About Me
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleAddSection('experience')}
                    data-testid="option-add-experience"
                  >
                    Experience
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleAddSection('projects')}
                    data-testid="option-add-projects"
                  >
                    Projects (GitHub)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleAddSection('articles')}
                    data-testid="option-add-articles"
                  >
                    Articles (Medium)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleAddSection('contact')}
                    data-testid="option-add-contact"
                  >
                    Contact
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Two Column Layout */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
          {/* Left: Editor */}
          <div className={`space-y-6 ${showPreview ? 'hidden lg:block' : ''}`}>
            {/* Personal Info */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Personal Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={resumeData.personalInfo.name}
                    onChange={(e) =>
                      updateResumeData({
                        personalInfo: { ...resumeData.personalInfo, name: e.target.value },
                      })
                    }
                    placeholder="John Doe"
                    className="text-lg"
                    data-testid="input-name"
                  />
                </div>
                <div>
                  <Label htmlFor="title">Professional Title</Label>
                  <Input
                    id="title"
                    value={resumeData.personalInfo.title}
                    onChange={(e) =>
                      updateResumeData({
                        personalInfo: { ...resumeData.personalInfo, title: e.target.value },
                      })
                    }
                    placeholder="Software Engineer"
                    className="text-lg"
                    data-testid="input-title"
                  />
                </div>
              </div>
            </div>

            {/* Sections */}
            {resumeData.sections.length === 0 ? (
              <div className="text-center py-16 space-y-4 border-2 border-dashed rounded-lg">
                <FileText className="h-16 w-16 mx-auto text-muted-foreground opacity-50" />
                <div>
                  <h2 className="text-2xl font-semibold mb-2">Start Building Your Resume</h2>
                  <p className="text-muted-foreground mb-4">
                    Add sections to create your professional resume
                  </p>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="lg" data-testid="button-add-first-section">
                        <Plus className="h-5 w-5 mr-2" />
                        Add Your First Section
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleAddSection('about')}>
                        About Me
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleAddSection('experience')}>
                        Experience
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleAddSection('projects')}>
                        Projects (GitHub)
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleAddSection('articles')}>
                        Articles (Medium)
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleAddSection('contact')}>
                        Contact
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="sections">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="space-y-4"
                    >
                      {resumeData.sections
                        .sort((a, b) => a.order - b.order)
                        .map((section, index) => (
                          <Draggable key={section.id} draggableId={section.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className={`${snapshot.isDragging ? 'shadow-lg' : ''}`}
                              >
                                {renderSection(section, provided)}
                              </div>
                            )}
                          </Draggable>
                        ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </div>

          {/* Right: Live Preview */}
          <div className={`${showPreview ? '' : 'hidden lg:block'}`}>
            <div className="sticky top-24">
              <h2 className="text-xl font-semibold mb-4">Live Preview</h2>
              <div className="max-h-[calc(100vh-180px)] overflow-hidden">
                <ResumePreview />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
