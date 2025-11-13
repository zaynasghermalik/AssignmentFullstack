import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { GripVertical, Trash2, BookOpen, RefreshCw, Calendar, AlertCircle } from 'lucide-react';
import type { ArticlesSection as ArticlesSectionType, MediumArticle } from '@shared/schema';
import { useResume } from '@/contexts/ResumeContext';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

interface ArticlesSectionProps {
  section: ArticlesSectionType;
  dragHandleProps?: any;
}

export function ArticlesSection({ section, dragHandleProps }: ArticlesSectionProps) {
  const { updateSection, deleteSection } = useResume();
  const [username, setUsername] = useState(section.mediumUsername);
  const { toast } = useToast();

  const { data: articles, isLoading, error, isError, refetch } = useQuery<MediumArticle[]>({
    queryKey: [`/api/medium/articles/${section.mediumUsername}`],
    enabled: !!section.mediumUsername,
  });

  const handleFetchArticles = () => {
    if (username) {
      if (username === section.mediumUsername) {
        // Same username - just refetch
        refetch();
      } else {
        // New username - update section (will trigger refetch via queryKey change)
        updateSection(section.id, { mediumUsername: username });
      }
    }
  };

  // Update section with fetched articles using useEffect
  useEffect(() => {
    if (articles && JSON.stringify(articles) !== JSON.stringify(section.articles)) {
      updateSection(section.id, { articles });
    }
  }, [articles, section.articles, section.id, updateSection]);

  // Show error toast when fetch fails
  useEffect(() => {
    if (isError) {
      toast({
        variant: 'destructive',
        title: 'Failed to fetch articles',
        description: error instanceof Error ? error.message : 'Could not load Medium articles. Please check the username.',
      });
    }
  }, [isError, error, toast]);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div
            {...dragHandleProps}
            className="cursor-grab active:cursor-grabbing text-accent hover-elevate p-1 rounded"
            data-testid="drag-handle-articles"
          >
            <GripVertical className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl truncate">Articles</CardTitle>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => deleteSection(section.id)}
          data-testid="button-delete-articles"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="medium-username">Medium Username</Label>
            <Input
              id="medium-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="@your-username"
              data-testid="input-medium-username"
            />
          </div>
          <Button
            onClick={handleFetchArticles}
            disabled={!username || isLoading}
            className="self-end"
            data-testid="button-fetch-articles"
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                Fetching...
              </>
            ) : (
              <>
                <BookOpen className="h-4 w-4 mr-1" />
                Fetch Articles
              </>
            )}
          </Button>
        </div>

        {isError && (
          <div className="flex items-start gap-3 p-4 border border-destructive rounded-md bg-destructive/10">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-destructive text-sm">Failed to load articles</p>
              <p className="text-muted-foreground text-sm mt-1">
                {error instanceof Error ? error.message : 'Please check the username and try again.'}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="flex-shrink-0"
              data-testid="button-retry-articles"
            >
              Retry
            </Button>
          </div>
        )}

        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}

        {!isLoading && !isError && section.articles.length === 0 && section.mediumUsername && (
          <div className="text-center py-8 text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No articles found for this user</p>
          </div>
        )}

        {!isLoading && !isError && section.articles.length === 0 && !section.mediumUsername && (
          <div className="text-center py-8 text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Enter a Medium username to fetch articles</p>
          </div>
        )}

        <div className="space-y-4">
          {section.articles.map((article, index) => (
            <Card key={index} className="hover-elevate">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold line-clamp-2" data-testid={`text-article-title-${index}`}>
                      {article.title}
                    </h4>
                    {article.pubDate && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(article.pubDate)}</span>
                      </div>
                    )}
                  </div>
                  {article.link && (
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      data-testid={`link-article-${index}`}
                    >
                      <a href={article.link} target="_blank" rel="noopener noreferrer">
                        <BookOpen className="h-4 w-4" />
                      </a>
                    </Button>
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
