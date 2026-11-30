import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const NotFound = () => (
  <div className="fade-scale-in container mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:py-32">
    <p className="font-reading text-7xl font-semibold tracking-tight text-brass sm:text-8xl">
      404
    </p>
    <h1 className="mt-6 font-reading text-3xl font-semibold tracking-tight text-foreground">
      This page doesn’t exist
    </h1>
    <p className="mt-3 text-muted-foreground">
      The link may be mistyped, or the page has moved. Your books are still in
      your library.
    </p>
    <div className="mt-8 flex gap-3">
      <Button asChild className="rounded-full">
        <Link to="/library">Open library</Link>
      </Button>
      <Button asChild variant="outline" className="rounded-full">
        <Link to="/">Home</Link>
      </Button>
    </div>
  </div>
);

export default NotFound;
