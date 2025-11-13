import { useResume } from '@/contexts/ResumeContext';
import { Button } from '@/components/ui/button';
import { Palette } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useEffect } from 'react';

export function ThemeToggle() {
  const { resumeData, updateResumeData } = useResume();

  useEffect(() => {
    const root = document.documentElement;
    if (resumeData.theme === 'modern') {
      root.classList.add('theme-modern');
    } else {
      root.classList.remove('theme-modern');
    }
  }, [resumeData.theme]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="default"
          data-testid="button-theme-toggle"
          className="gap-2"
        >
          <Palette className="h-4 w-4" />
          <span className="hidden sm:inline">
            {resumeData.theme === 'classic' ? 'Classic Professional' : 'Modern Minimal'}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => updateResumeData({ theme: 'classic' })}
          data-testid="option-theme-classic"
        >
          Classic Professional
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => updateResumeData({ theme: 'modern' })}
          data-testid="option-theme-modern"
        >
          Modern Minimal
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
