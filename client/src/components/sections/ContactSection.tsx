import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { GripVertical, Trash2, Edit, Check, X, Mail, Phone, Linkedin, Github as GithubIcon, Globe } from 'lucide-react';
import type { ContactSection as ContactSectionType } from '@shared/schema';
import { useResume } from '@/contexts/ResumeContext';

interface ContactSectionProps {
  section: ContactSectionType;
  dragHandleProps?: any;
}

export function ContactSection({ section, dragHandleProps }: ContactSectionProps) {
  const { updateSection, deleteSection } = useResume();
  const [isEditing, setIsEditing] = useState(
    !section.info.email && !section.info.phone && !section.info.linkedin
  );
  const [info, setInfo] = useState(section.info);

  const handleSave = () => {
    updateSection(section.id, { info });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setInfo(section.info);
    setIsEditing(false);
  };

  const hasAnyInfo = info.email || info.phone || info.linkedin || info.github || info.website;

  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div
            {...dragHandleProps}
            className="cursor-grab active:cursor-grabbing text-accent hover-elevate p-1 rounded"
            data-testid="drag-handle-contact"
          >
            <GripVertical className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl truncate">Contact</CardTitle>
        </div>
        <div className="flex gap-1">
          {!isEditing ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsEditing(true)}
              data-testid="button-edit-contact"
            >
              <Edit className="h-4 w-4" />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => deleteSection(section.id)}
            data-testid="button-delete-contact"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={info.email || ''}
                onChange={(e) => setInfo({ ...info, email: e.target.value })}
                placeholder="your.email@example.com"
                data-testid="input-email"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                value={info.phone || ''}
                onChange={(e) => setInfo({ ...info, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                data-testid="input-phone"
              />
            </div>
            <div>
              <Label htmlFor="linkedin">LinkedIn URL</Label>
              <Input
                id="linkedin"
                type="url"
                value={info.linkedin || ''}
                onChange={(e) => setInfo({ ...info, linkedin: e.target.value })}
                placeholder="https://linkedin.com/in/username"
                data-testid="input-linkedin"
              />
            </div>
            <div>
              <Label htmlFor="github">GitHub URL</Label>
              <Input
                id="github"
                type="url"
                value={info.github || ''}
                onChange={(e) => setInfo({ ...info, github: e.target.value })}
                placeholder="https://github.com/username"
                data-testid="input-github"
              />
            </div>
            <div>
              <Label htmlFor="website">Website URL</Label>
              <Input
                id="website"
                type="url"
                value={info.website || ''}
                onChange={(e) => setInfo({ ...info, website: e.target.value })}
                placeholder="https://yourwebsite.com"
                data-testid="input-website"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSave} size="sm" data-testid="button-save-contact">
                <Check className="h-4 w-4 mr-1" />
                Save
              </Button>
              <Button
                onClick={handleCancel}
                variant="outline"
                size="sm"
                data-testid="button-cancel-contact"
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        ) : hasAnyInfo ? (
          <div className="space-y-3">
            {info.email && (
              <div className="flex items-center gap-3" data-testid="contact-email">
                <Mail className="h-5 w-5 text-accent" />
                <a href={`mailto:${info.email}`} className="text-base hover:underline">
                  {info.email}
                </a>
              </div>
            )}
            {info.phone && (
              <div className="flex items-center gap-3" data-testid="contact-phone">
                <Phone className="h-5 w-5 text-accent" />
                <a href={`tel:${info.phone}`} className="text-base hover:underline">
                  {info.phone}
                </a>
              </div>
            )}
            {info.linkedin && (
              <div className="flex items-center gap-3" data-testid="contact-linkedin">
                <Linkedin className="h-5 w-5 text-accent" />
                <a
                  href={info.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base hover:underline truncate"
                >
                  {info.linkedin}
                </a>
              </div>
            )}
            {info.github && (
              <div className="flex items-center gap-3" data-testid="contact-github">
                <GithubIcon className="h-5 w-5 text-accent" />
                <a
                  href={info.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base hover:underline truncate"
                >
                  {info.github}
                </a>
              </div>
            )}
            {info.website && (
              <div className="flex items-center gap-3" data-testid="contact-website">
                <Globe className="h-5 w-5 text-accent" />
                <a
                  href={info.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base hover:underline truncate"
                >
                  {info.website}
                </a>
              </div>
            )}
          </div>
        ) : (
          <p className="text-base text-muted-foreground">
            No contact information yet. Click edit to add your details.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
