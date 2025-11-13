import { useResume } from '@/contexts/ResumeContext';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, Linkedin, Github as GithubIcon, Globe, Star, Code2, FileText, Briefcase } from 'lucide-react';
import type { ResumeSection } from '@shared/schema';

export function ResumePreview() {
  const { resumeData } = useResume();
  const { personalInfo, sections, theme } = resumeData;

  const sortedSections = [...sections].sort((a, b) => a.order - b.order);

  const fontClass = theme === 'classic' ? 'font-serif' : 'font-sans';

  return (
    <Card className="h-full overflow-y-auto">
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2 border-b-2 border-primary pb-6">
          <h1 className={`text-4xl font-bold text-primary ${fontClass}`} data-testid="preview-name">
            {personalInfo.name || 'Your Name'}
          </h1>
          <p className="text-xl text-accent font-semibold" data-testid="preview-title">
            {personalInfo.title || 'Your Professional Title'}
          </p>
        </div>

        {/* Sections */}
        {sortedSections.map((section) => (
          <div key={section.id} className="space-y-4">
            {renderSection(section, fontClass)}
          </div>
        ))}

        {sortedSections.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg">Your resume preview will appear here</p>
            <p className="text-sm mt-2">Add sections to get started</p>
          </div>
        )}
      </div>
    </Card>
  );
}

function renderSection(section: ResumeSection, fontClass: string) {
  switch (section.type) {
    case 'about':
      return (
        <div>
          <h2 className={`text-2xl font-bold text-primary mb-3 ${fontClass}`}>About Me</h2>
          <p className="text-base whitespace-pre-wrap leading-relaxed">
            {section.content || 'No content yet.'}
          </p>
        </div>
      );

    case 'experience':
      return (
        <div>
          <h2 className={`text-2xl font-bold text-primary mb-3 ${fontClass}`}>Experience</h2>
          {section.entries.length === 0 ? (
            <p className="text-muted-foreground">No experience entries yet.</p>
          ) : (
            <div className="space-y-4">
              {section.entries.map((entry) => (
                <div key={entry.id} className="border-l-3 border-accent pl-4 space-y-1">
                  <div className="flex items-baseline justify-between gap-4 flex-wrap">
                    <h3 className="text-lg font-semibold text-primary">{entry.role}</h3>
                    <Badge variant="secondary" className="text-sm">
                      {entry.startDate} - {entry.current ? 'Present' : entry.endDate}
                    </Badge>
                  </div>
                  <p className="text-base text-muted-foreground">{entry.company}</p>
                  {entry.description && (
                    <p className="text-base whitespace-pre-wrap leading-relaxed mt-2">
                      {entry.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      );

    case 'projects':
      return (
        <div>
          <h2 className={`text-2xl font-bold text-primary mb-3 ${fontClass}`}>Projects</h2>
          {!section.githubUsername ? (
            <p className="text-muted-foreground">No GitHub username set.</p>
          ) : section.repositories.length === 0 ? (
            <p className="text-muted-foreground">No repositories loaded yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {section.repositories.slice(0, 6).map((repo) => (
                <div key={repo.id} className="space-y-2">
                  <div className="flex items-start gap-2">
                    <GithubIcon className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base">{repo.name}</h3>
                      {repo.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {repo.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap ml-7">
                    {repo.language && (
                      <Badge variant="secondary" className="text-xs">
                        <Code2 className="h-3 w-3 mr-1" />
                        {repo.language}
                      </Badge>
                    )}
                    <Badge variant="secondary" className="text-xs">
                      <Star className="h-3 w-3 mr-1" />
                      {repo.stargazers_count}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );

    case 'articles':
      return (
        <div>
          <h2 className={`text-2xl font-bold text-primary mb-3 ${fontClass}`}>Articles</h2>
          {!section.mediumUsername ? (
            <p className="text-muted-foreground">No Medium username set.</p>
          ) : section.articles.length === 0 ? (
            <p className="text-muted-foreground">No articles loaded yet.</p>
          ) : (
            <div className="space-y-4">
              {section.articles.slice(0, 5).map((article) => (
                <div key={article.guid} className="border-l-3 border-accent pl-4 space-y-1">
                  <h3 className="text-lg font-semibold">{article.title}</h3>
                  {article.description && (
                    <p
                      className="text-sm text-muted-foreground line-clamp-2"
                      dangerouslySetInnerHTML={{
                        __html: article.description.replace(/<[^>]*>/g, ''),
                      }}
                    />
                  )}
                  <Badge variant="secondary" className="text-xs">
                    <FileText className="h-3 w-3 mr-1" />
                    {new Date(article.pubDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      );

    case 'contact':
      return (
        <div>
          <h2 className={`text-2xl font-bold text-primary mb-3 ${fontClass}`}>Contact</h2>
          <div className="space-y-3">
            {section.info.email && (
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-accent" />
                <span className="text-base">{section.info.email}</span>
              </div>
            )}
            {section.info.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-accent" />
                <span className="text-base">{section.info.phone}</span>
              </div>
            )}
            {section.info.linkedin && (
              <div className="flex items-center gap-3">
                <Linkedin className="h-5 w-5 text-accent" />
                <span className="text-base truncate">{section.info.linkedin}</span>
              </div>
            )}
            {section.info.github && (
              <div className="flex items-center gap-3">
                <GithubIcon className="h-5 w-5 text-accent" />
                <span className="text-base truncate">{section.info.github}</span>
              </div>
            )}
            {section.info.website && (
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-accent" />
                <span className="text-base truncate">{section.info.website}</span>
              </div>
            )}
            {!section.info.email &&
              !section.info.phone &&
              !section.info.linkedin &&
              !section.info.github &&
              !section.info.website && (
                <p className="text-muted-foreground">No contact information yet.</p>
              )}
          </div>
        </div>
      );

    default:
      return null;
  }
}
