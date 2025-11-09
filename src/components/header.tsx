import Link from "next/link";
import { Logo } from "@/components/logo";

export function Header() {
  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 border-b bg-card">
      <div className="container mx-auto flex items-center gap-3">
        <Link href="/" className="flex items-center gap-3 text-primary">
          <Logo />
          <span className="text-xl font-bold font-headline text-foreground">InterviewAce</span>
        </Link>
      </div>
    </header>
  );
}
