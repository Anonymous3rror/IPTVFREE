import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container px-4 md:px-8 mx-auto py-32 flex flex-col items-center justify-center text-center">
      <div className="p-6 bg-amber-500/10 rounded-full text-amber-500 mb-8">
        <AlertTriangle className="h-16 w-16" />
      </div>
      <h1 className="font-heading text-5xl md:text-6xl font-extrabold mb-4">404</h1>
      <h2 className="text-2xl font-bold mb-6">Page Not Found</h2>
      <p className="text-muted-foreground mb-10 max-w-md">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>
      <Link to="/">
        <Button size="lg" className="rounded-xl px-10 h-14 font-bold">Return Home</Button>
      </Link>
    </div>
  );
}
