import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { GripVertical, Trash2, Edit, Check, X } from 'lucide-react';
import type { AboutSection as AboutSectionType } from '@shared/schema';
import { useResume } from '@/contexts/ResumeContext';

interface AboutSectionProps {
  section: AboutSectionType;
  dragHandleProps?: any;
}

export function AboutSection({ section, dragHandleProps }: AboutSectionProps) {
  const { updateSection, deleteSection } = useResume();
  const [isEditing, setIsEditing] = useState(!section.content);
  const [content, setContent] = useState(section.content);

  const handleSave = () => {
    updateSection(section.id, { content });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setContent(section.content);
    setIsEditing(false);
  };

  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div
            {...dragHandleProps}
            className="cursor-grab active:cursor-grabbing text-accent hover-elevate p-1 rounded"
            data-testid="drag-handle-about"
          >
            <GripVertical className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl truncate">About Me</CardTitle>
        </div>
        <div className="flex gap-1">
          {!isEditing ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsEditing(true)}
              data-testid="button-edit-about"
            >
              <Edit className="h-4 w-4" />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => deleteSection(section.id)}
            data-testid="button-delete-about"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tell us about yourself..."
                className="min-h-[150px] resize-y"
                data-testid="input-about-content"
              />
              <p className="text-sm text-muted-foreground mt-2">
                {content.length} characters
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSave} size="sm" data-testid="button-save-about">
                <Check className="h-4 w-4 mr-1" />
                Save
              </Button>
              <Button
                onClick={handleCancel}
                variant="outline"
                size="sm"
                data-testid="button-cancel-about"
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-base whitespace-pre-wrap" data-testid="text-about-content">
            {content || 'No content yet. Click edit to add your bio.'}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
