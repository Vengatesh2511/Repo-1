import { InterviewSetup } from '@/components/interview-setup';

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-primary font-headline tracking-tight">
          Welcome to InterviewAce
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Practice your interview skills with our AI-powered simulator. Get instant feedback and track your progress to land your dream job.
        </p>
      </div>
      <div className="mt-12 max-w-xl mx-auto">
        <InterviewSetup />
      </div>
    </div>
  );
}
