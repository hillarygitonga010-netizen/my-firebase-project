import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-center p-4">
      <div className="max-w-md">
        <SearchX className="mx-auto h-24 w-24 text-primary" />
        <h1 className="mt-8 text-6xl font-bold font-headline text-primary">404</h1>
        <h2 className="mt-4 text-3xl font-bold font-headline tracking-tight">
          Oops! Page Not Found.
        </h2>
        <p className="mt-4 text-muted-foreground">
          The page you are looking for does not exist. It might have been moved or deleted.
          Let's get you back on track.
        </p>
        <Button asChild className="mt-8" size="lg">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-5 w-5" />
            Go Back to Dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}
