import { ResumeBuilder } from '@/components/ResumeBuilder';
import { ResumeProvider } from '@/contexts/ResumeContext';

export default function Home() {
  return (
    <ResumeProvider>
      <ResumeBuilder />
    </ResumeProvider>
  );
}
