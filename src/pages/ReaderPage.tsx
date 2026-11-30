import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PDFReader } from '@/components/reader/PDFReader';
import { Button } from '@/components/ui/button';
import { getDocument } from '@/lib/db/database';
import type { PDFDocument } from '@/lib/db/types';

const ReaderPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [document, setDocument] = useState<PDFDocument | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>(
    'loading'
  );

  const pageParam = Number.parseInt(searchParams.get('page') ?? '', 10);
  const [initialPage] = useState(() =>
    Number.isFinite(pageParam) && pageParam > 0 ? pageParam : undefined
  );

  // The page param is only a one-time jump target; drop it so a refresh resumes saved progress.
  useEffect(() => {
    if (searchParams.has('page')) {
      const next = new URLSearchParams(searchParams);
      next.delete('page');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    getDocument(id)
      .then((doc) => {
        if (cancelled) return;
        if (doc) {
          setDocument(doc);
          setStatus('ready');
        } else {
          setStatus('missing');
        }
      })
      .catch((err) => {
        console.error('Error loading document:', err);
        if (!cancelled) setStatus('missing');
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleClose = useCallback(() => {
    navigate('/library');
  }, [navigate]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
          <p className="text-sm text-muted-foreground">Opening book…</p>
        </div>
      </div>
    );
  }

  if (!id || status === 'missing' || !document) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="fade-scale-in max-w-md text-center">
          <h1 className="font-reading text-3xl font-semibold tracking-tight text-foreground">
            This book isn’t in your library
          </h1>
          <p className="mt-3 text-muted-foreground">
            It may have been deleted, or it was added in another browser. Books
            are stored on the device where you uploaded them.
          </p>
          <Button onClick={handleClose} className="mt-8 rounded-full">
            Back to library
          </Button>
        </div>
      </div>
    );
  }

  return (
    <PDFReader
      document={document}
      initialPage={initialPage}
      onClose={handleClose}
    />
  );
};

export default ReaderPage;
