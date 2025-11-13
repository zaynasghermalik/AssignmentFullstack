import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { GripVertical, Trash2, Plus, Edit, Check, X, Briefcase } from 'lucide-react';
import type { ExperienceSection as ExperienceSectionType, ExperienceEntry } from '@shared/schema';
import { useResume } from '@/contexts/ResumeContext';
import { Badge } from '@/components/ui/badge';

interface ExperienceSectionProps {
  section: ExperienceSectionType;
  dragHandleProps?: any;
}

export function ExperienceSection({ section, dragHandleProps }: ExperienceSectionProps) {
  const { updateSection, deleteSection } = useResume();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newEntry, setNewEntry] = useState<Partial<ExperienceEntry> | null>(null);

  const handleAddEntry = () => {
    setNewEntry({
      id: crypto.randomUUID(),
      company: '',
      role: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    });
  };

  const handleSaveNew = () => {
    if (newEntry && newEntry.company && newEntry.role) {
      updateSection(section.id, {
        entries: [...section.entries, newEntry as ExperienceEntry],
      });
      setNewEntry(null);
    }
  };

  const handleUpdateEntry = (id: string, updates: Partial<ExperienceEntry>) => {
    updateSection(section.id, {
      entries: section.entries.map(entry =>
        entry.id === id ? { ...entry, ...updates } : entry
      ),
    });
  };

  const handleDeleteEntry = (id: string) => {
    updateSection(section.id, {
      entries: section.entries.filter(entry => entry.id !== id),
    });
  };

  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div
            {...dragHandleProps}
            className="cursor-grab active:cursor-grabbing text-accent hover-elevate p-1 rounded"
            data-testid="drag-handle-experience"
          >
            <GripVertical className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl truncate">Experience</CardTitle>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleAddEntry}
            data-testid="button-add-experience"
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => deleteSection(section.id)}
            data-testid="button-delete-experience-section"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {section.entries.length === 0 && !newEntry ? (
          <div className="text-center py-8 text-muted-foreground">
            <Briefcase className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No experience entries yet.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddEntry}
              className="mt-4"
              data-testid="button-add-first-experience"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Experience
            </Button>
          </div>
        ) : null}

        {section.entries.map((entry, index) => (
          <div
            key={entry.id}
            className="border-l-2 border-accent pl-4 py-2 space-y-2"
            data-testid={`experience-entry-${index}`}
          >
            {editingId === entry.id ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Company</Label>
                    <Input
                      value={entry.company}
                      onChange={(e) => handleUpdateEntry(entry.id, { company: e.target.value })}
                      data-testid={`input-company-${index}`}
                    />
                  </div>
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={entry.role}
                      onChange={(e) => handleUpdateEntry(entry.id, { role: e.target.value })}
                      data-testid={`input-role-${index}`}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Start Date</Label>
                    <Input
                      type="month"
                      value={entry.startDate}
                      onChange={(e) => handleUpdateEntry(entry.id, { startDate: e.target.value })}
                      data-testid={`input-start-date-${index}`}
                    />
                  </div>
                  <div>
                    <Label>End Date</Label>
                    <Input
                      type="month"
                      value={entry.endDate || ''}
                      onChange={(e) => handleUpdateEntry(entry.id, { endDate: e.target.value })}
                      disabled={entry.current}
                      data-testid={`input-end-date-${index}`}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`current-${entry.id}`}
                    checked={entry.current}
                    onCheckedChange={(checked) =>
                      handleUpdateEntry(entry.id, { current: checked as boolean, endDate: '' })
                    }
                    data-testid={`checkbox-current-${index}`}
                  />
                  <Label htmlFor={`current-${entry.id}`}>Currently working here</Label>
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={entry.description}
                    onChange={(e) => handleUpdateEntry(entry.id, { description: e.target.value })}
                    placeholder="Describe your responsibilities and achievements..."
                    className="min-h-[100px]"
                    data-testid={`input-description-${index}`}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setEditingId(null)} size="sm" data-testid={`button-save-experience-${index}`}>
                    <Check className="h-4 w-4 mr-1" />
                    Done
                  </Button>
                  <Button
                    onClick={() => handleDeleteEntry(entry.id)}
                    variant="outline"
                    size="sm"
                    data-testid={`button-delete-experience-${index}`}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-base" data-testid={`text-role-${index}`}>
                      {entry.role}
                    </h4>
                    <p className="text-sm text-muted-foreground" data-testid={`text-company-${index}`}>
                      {entry.company}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs whitespace-nowrap" data-testid={`badge-dates-${index}`}>
                      {entry.startDate} - {entry.current ? 'Present' : entry.endDate}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setEditingId(entry.id)}
                      className="h-7 w-7"
                      data-testid={`button-edit-experience-${index}`}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                {entry.description && (
                  <p className="text-sm whitespace-pre-wrap" data-testid={`text-description-${index}`}>
                    {entry.description}
                  </p>
                )}
              </>
            )}
          </div>
        ))}

        {newEntry && (
          <div className="border-l-2 border-accent pl-4 py-2 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Company *</Label>
                <Input
                  value={newEntry.company || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, company: e.target.value })}
                  placeholder="Company name"
                  data-testid="input-new-company"
                />
              </div>
              <div>
                <Label>Role *</Label>
                <Input
                  value={newEntry.role || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, role: e.target.value })}
                  placeholder="Your role"
                  data-testid="input-new-role"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Start Date</Label>
                <Input
                  type="month"
                  value={newEntry.startDate || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, startDate: e.target.value })}
                  data-testid="input-new-start-date"
                />
              </div>
              <div>
                <Label>End Date</Label>
                <Input
                  type="month"
                  value={newEntry.endDate || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, endDate: e.target.value })}
                  disabled={newEntry.current}
                  data-testid="input-new-end-date"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="new-current"
                checked={newEntry.current}
                onCheckedChange={(checked) =>
                  setNewEntry({ ...newEntry, current: checked as boolean, endDate: '' })
                }
                data-testid="checkbox-new-current"
              />
              <Label htmlFor="new-current">Currently working here</Label>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={newEntry.description || ''}
                onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                placeholder="Describe your responsibilities and achievements..."
                className="min-h-[100px]"
                data-testid="input-new-description"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSaveNew} size="sm" data-testid="button-save-new-experience">
                <Check className="h-4 w-4 mr-1" />
                Add
              </Button>
              <Button
                onClick={() => setNewEntry(null)}
                variant="outline"
                size="sm"
                data-testid="button-cancel-new-experience"
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
