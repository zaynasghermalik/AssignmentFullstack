import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { GripVertical, Trash2, FileText, RefreshCw, ExternalLink } from 'lucide-react';
import type { ArticlesSection as ArticlesSectionType, MediumArticle } from '@shared/schema';
import { useResume } from '@/contexts/ResumeContext';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';

interface ArticlesSectionProps {
  section: ArticlesSectionType;
  dragHandleProps?: any;
}

export function ArticlesSection({ section, dragHandleProps }: ArticlesSectionProps) {
  const { updateSection, deleteSection } = useResume();
  const [username, setUsername] = useState(section.mediumUsername);

  const { data: articles, isLoading, refetch, isSuccess } = useQuery<MediumArticle[]>({
    queryKey: [`/api/medium/articles/${section.mediumUsername}`],
    enabled: !!section.mediumUsername,
  });

  const handleFetchArticles = () => {
    if (username) {
      updateSection(section.id, { mediumUsername: username });
      setTimeout(() => refetch(), 100);
    }
  };

  // Update section with fetched articles
  if (isSuccess && articles && JSON.stringify(articles) !== JSON.stringify(section.articles)) {
    updateSection(section.id, { articles });
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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
          <CardTitle className="text-xl truncate">Medium Articles</CardTitle>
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
            className="mt-auto"
            data-testid="button-fetch-articles"
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Fetch
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            ))}
          </div>
        ) : articles && articles.length > 0 ? (
          <div className="space-y-4">
            {articles.slice(0, 5).map((article, index) => (
              <a
                key={article.guid}
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block border-l-2 border-accent pl-4 py-2 hover-elevate rounded"
                data-testid={`link-article-${index}`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-lg flex-1" data-testid={`text-article-title-${index}`}>
                      {article.title}
                    </h4>
                    <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
                  </div>
                  {article.description && (
                    <p
                      className="text-sm text-muted-foreground line-clamp-2"
                      dangerouslySetInnerHTML={{
                        __html: article.description.replace(/<[^>]*>/g, ''),
                      }}
                      data-testid={`text-article-description-${index}`}
                    />
                  )}
                  <Badge variant="secondary" className="text-xs" data-testid={`badge-date-${index}`}>
                    <FileText className="h-3 w-3 mr-1" />
                    {formatDate(article.pubDate)}
                  </Badge>
                </div>
              </a>
            ))}
          </div>
        ) : section.mediumUsername && !articles ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No articles found for this username.</p>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Enter your Medium username and click Fetch to display your articles.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
