import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { GripVertical, Trash2, Github, Star, RefreshCw, Code2, AlertCircle } from 'lucide-react';
import type { ProjectsSection as ProjectsSectionType, GithubRepo } from '@shared/schema';
import { useResume } from '@/contexts/ResumeContext';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

interface ProjectsSectionProps {
  section: ProjectsSectionType;
  dragHandleProps?: any;
}

export function ProjectsSection({ section, dragHandleProps }: ProjectsSectionProps) {
  const { updateSection, deleteSection } = useResume();
  const [username, setUsername] = useState(section.githubUsername);
  const { toast } = useToast();

  const { data: repos, isLoading, error, isError, refetch } = useQuery<GithubRepo[]>({
    queryKey: [`/api/github/repos/${section.githubUsername}`],
    enabled: !!section.githubUsername,
  });

  const handleFetchRepos = () => {
    if (username) {
      if (username === section.githubUsername) {
        // Same username - just refetch
        refetch();
      } else {
        // New username - update section (will trigger refetch via queryKey change)
        updateSection(section.id, { githubUsername: username });
      }
    }
  };

  // Update section with fetched repositories using useEffect
  useEffect(() => {
    if (repos && JSON.stringify(repos) !== JSON.stringify(section.repositories)) {
      updateSection(section.id, { repositories: repos });
    }
  }, [repos, section.repositories, section.id, updateSection]);

  // Show error toast when fetch fails
  useEffect(() => {
    if (isError) {
      toast({
        variant: 'destructive',
        title: 'Failed to fetch repositories',
        description: error instanceof Error ? error.message : 'Could not load GitHub repositories. Please check the username.',
      });
    }
  }, [isError, error, toast]);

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
            className="self-end"
            data-testid="button-fetch-repos"
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                Fetching...
              </>
            ) : (
              <>
                <Github className="h-4 w-4 mr-1" />
                Fetch Repos
              </>
            )}
          </Button>
        </div>

        {isError && (
          <div className="flex items-start gap-3 p-4 border border-destructive rounded-md bg-destructive/10">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-destructive text-sm">Failed to load repositories</p>
              <p className="text-muted-foreground text-sm mt-1">
                {error instanceof Error ? error.message : 'Please check the username and try again.'}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="flex-shrink-0"
              data-testid="button-retry-repos"
            >
              Retry
            </Button>
          </div>
        )}

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        )}

        {!isLoading && !isError && section.repositories.length === 0 && section.githubUsername && (
          <div className="text-center py-8 text-muted-foreground">
            <Github className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No repositories found for this user</p>
          </div>
        )}

        {!isLoading && !isError && section.repositories.length === 0 && !section.githubUsername && (
          <div className="text-center py-8 text-muted-foreground">
            <Github className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Enter a GitHub username to fetch repositories</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {section.repositories.map((repo) => (
            <Card key={repo.id} className="hover-elevate">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold truncate" data-testid={`text-repo-name-${repo.id}`}>
                      {repo.name}
                    </h4>
                    {repo.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {repo.description}
                      </p>
                    )}
                  </div>
                  {repo.html_url && (
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      data-testid={`link-repo-${repo.id}`}
                    >
                      <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                        <Github className="h-4 w-4" />
                      </a>
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {repo.language && (
                    <Badge variant="secondary" className="text-xs">
                      <Code2 className="h-3 w-3 mr-1" />
                      {repo.language}
                    </Badge>
                  )}
                  {repo.stargazers_count > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      <Star className="h-3 w-3 mr-1" />
                      {repo.stargazers_count}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
