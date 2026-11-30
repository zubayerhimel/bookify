import { FileUp } from 'lucide-react';

interface LibraryEmptyStateProps {
  onUploadClick: () => void;
}

export function LibraryEmptyState({ onUploadClick }: LibraryEmptyStateProps) {
  return (
    <button
      type="button"
      onClick={onUploadClick}
      className="group fade-scale-in flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-border bg-card/60 px-6 py-20 text-center transition-[border-color,background-color] duration-200 hover:border-primary/40 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:py-28"
    >
      <span className="grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-medium transition-transform duration-200 ease-(--ease-out) group-active:scale-95">
        <FileUp className="h-6 w-6" />
      </span>
      <span className="mt-6 font-reading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Add your first PDF
      </span>
      <span className="mt-3 max-w-sm text-muted-foreground">
        Drop a file anywhere on this page, or click to choose one. It's saved on
        this device and opens where you left off.
      </span>
    </button>
  );
}
