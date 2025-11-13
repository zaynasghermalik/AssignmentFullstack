import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { GripVertical, Trash2, Github, Star, RefreshCw, Code2 } from 'lucide-react';
import type { ProjectsSection as ProjectsSectionType, GithubRepo } from '@shared/schema';
import { useResume } from '@/contexts/ResumeContext';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';

interface ProjectsSectionProps {
  section: ProjectsSectionType;
  dragHandleProps?: any;
}

export function ProjectsSection({ section, dragHandleProps }: ProjectsSectionProps) {
  const { updateSection, deleteSection } = useResume();
  const [username, setUsername] = useState(section.githubUsername);

  const { data: repos, isLoading, refetch, isSuccess } = useQuery<GithubRepo[]>({
    queryKey: [`/api/github/repos/${section.githubUsername}`],
    enabled: !!section.githubUsername,
  });

  const handleFetchRepos = () => {
    if (username) {
      updateSection(section.id, { githubUsername: username });
      setTimeout(() => refetch(), 100);
    }
  };

  // Update section with fetched repositories
  if (isSuccess && repos && JSON.stringify(repos) !== JSON.stringify(section.repositories)) {
    updateSection(section.id, { repositories: repos });
  }

  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div
            {...dragHandleProps}
            className="cursor-grab active:cursor-grabbing text-accent hover-elevate p-1 rounded"
            data-testid="drag-handle-projects"
          >
            <GripVertical className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl truncate">Projects</CardTitle>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => deleteSection(section.id)}
          data-testid="button-delete-projects"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="github-username">GitHub Username</Label>
            <Input
              id="github-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="your-username"
              data-testid="input-github-username"
            />
          </div>
          <Button
            onClick={handleFetchRepos}
            disabled={!username || isLoading}
            className="mt-auto"
            data-testid="button-fetch-repos"
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Fetch
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-4 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : repos && repos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {repos.slice(0, 6).map((repo, index) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
                data-testid={`link-repo-${index}`}
              >
                <Card className="hover-elevate h-full">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start gap-2">
                      <Github className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-base truncate" data-testid={`text-repo-name-${index}`}>
                          {repo.name}
                        </h4>
                        {repo.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-1" data-testid={`text-repo-description-${index}`}>
                            {repo.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {repo.language && (
                        <Badge variant="secondary" className="text-xs" data-testid={`badge-language-${index}`}>
                          <Code2 className="h-3 w-3 mr-1" />
                          {repo.language}
                        </Badge>
                      )}
                      <Badge variant="secondary" className="text-xs" data-testid={`badge-stars-${index}`}>
                        <Star className="h-3 w-3 mr-1" />
                        {repo.stargazers_count}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        ) : section.githubUsername && !repos ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No repositories found for this username.</p>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Github className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Enter your GitHub username and click Fetch to display your repositories.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
