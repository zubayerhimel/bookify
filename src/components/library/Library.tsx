import { Upload } from 'lucide-react';
import {
  type ChangeEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useLibrary } from '@/hooks/useLibrary';
import type { PDFDocument } from '@/lib/db/types';
import { LibraryCard } from './LibraryCard';
import { LibraryEmptyState } from './LibraryEmptyState';

export function Library() {
  const {
    documents,
    loading,
    uploading,
    uploadProgress,
    error,
    uploadDocuments,
    renameDocument,
    deleteDocument,
  } = useLibrary();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const processFiles = useCallback(
    async (files: FileList | File[]) => {
      const pdfs = Array.from(files).filter(
        (file) =>
          file.type === 'application/pdf' ||
          file.name.toLowerCase().endsWith('.pdf')
      );
      await uploadDocuments(pdfs);
    },
    [uploadDocuments]
  );

  const handleFileChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files?.length) return;
      await processFiles(files);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [processFiles]
  );

  // Accept PDFs dropped anywhere on the page.
  useEffect(() => {
    const hasFiles = (e: DragEvent) =>
      !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');

    const onDragEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current += 1;
      setIsDragging(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    };
    const onDragLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      dragDepth.current -= 1;
      if (dragDepth.current <= 0) {
        dragDepth.current = 0;
        setIsDragging(false);
      }
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      dragDepth.current = 0;
      setIsDragging(false);
      if (e.dataTransfer?.files?.length) {
        void processFiles(e.dataTransfer.files);
      }
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [processFiles]);

  const handleOpenDocument = useCallback(
    (doc: PDFDocument) => {
      navigate(`/read/${doc.id}`);
    },
    [navigate]
  );

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-primary/25 border-t-primary" />
          <p className="text-sm text-muted-foreground">Loading your library…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10 sm:py-14">
      {isDragging && (
        <div className="fixed inset-0 z-100 flex animate-in items-center justify-center bg-background/80 p-6 backdrop-blur-sm fade-in-0 duration-150">
          <div className="fade-scale-in flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-primary/50 bg-card px-10 py-12 text-center shadow-book">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground">
              <Upload className="h-6 w-6" />
            </div>
            <div>
              <p className="font-reading text-xl font-semibold text-foreground">
                Drop your PDFs here
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Release to add them to your library
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mb-10 flex flex-col items-start justify-between gap-5 border-b border-border/70 pb-8 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-reading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Library
          </h1>
          <p className="mt-2 text-muted-foreground">
            {documents.length === 0
              ? 'Nothing here yet.'
              : `${documents.length} ${documents.length === 1 ? 'book' : 'books'}. Drop more PDFs anywhere on this page.`}
          </p>
        </div>

        <Button
          onClick={handleUploadClick}
          disabled={uploading}
          className="h-11 rounded-full px-6 shadow-soft"
        >
          <Upload className={uploading ? 'w-4 h-4 animate-pulse' : 'w-4 h-4'} />
          {uploading ? 'Adding PDF…' : 'Upload PDF'}
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {error && (
        <p role="alert" className="mb-6 text-sm text-destructive">
          {error}
        </p>
      )}

      {uploadProgress && (
        <div className="fade-scale-in mb-6 rounded-xl border bg-card p-4 shadow-soft">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Upload className="h-4 w-4 shrink-0 animate-pulse text-primary" />
              <span className="truncate text-sm font-medium text-foreground">
                {uploadProgress.batchTotal > 1
                  ? `Uploading ${uploadProgress.index} of ${uploadProgress.batchTotal}: ${uploadProgress.fileName}`
                  : `Uploading ${uploadProgress.fileName}`}
              </span>
            </div>
            <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
              {uploadProgress.percent}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-brass transition-[width] duration-200 ease-out"
              style={{ width: `${uploadProgress.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Library Grid or Empty State */}
      {documents.length === 0 ? (
        <LibraryEmptyState onUploadClick={handleUploadClick} />
      ) : (
        <div className="library-grid stagger-in">
          {documents.map((doc, i) => (
            <div key={doc.id} style={{ '--i': i } as React.CSSProperties}>
              <LibraryCard
                document={doc}
                onOpen={handleOpenDocument}
                onRename={renameDocument}
                onDelete={deleteDocument}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
