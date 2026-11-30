import { formatDistanceToNow } from 'date-fns';
import {
  Clock,
  Download,
  FileText,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  buildAnnotatedPdf,
  totalAnnotations,
  triggerDownload,
} from '@/lib/annotations-transfer';
import type { PDFDocument } from '@/lib/db/types';

interface LibraryCardProps {
  document: PDFDocument;
  onOpen: (doc: PDFDocument) => void;
  onRename: (id: string, newTitle: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function LibraryCard({
  document: doc,
  onOpen,
  onRename,
  onDelete,
}: LibraryCardProps) {
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [newTitle, setNewTitle] = useState(doc.title);

  const progressPercent = Math.round((doc.currentPage / doc.totalPages) * 100);

  const handleRename = useCallback(async () => {
    if (newTitle.trim() && newTitle !== doc.title) {
      await onRename(doc.id, newTitle.trim());
    }
    setIsRenameOpen(false);
  }, [doc.id, doc.title, newTitle, onRename]);

  const handleDelete = useCallback(async () => {
    await onDelete(doc.id);
    setIsDeleteOpen(false);
  }, [doc.id, onDelete]);

  const handleDownload = useCallback(async () => {
    const toastId = toast.loading('Preparing your download\u2026');
    try {
      const { blob, fileName, counts } = await buildAnnotatedPdf(doc.id);
      triggerDownload(blob, fileName);
      const total = totalAnnotations(counts);
      toast.success(
        total > 0
          ? `Downloaded with ${total} saved ${total === 1 ? 'annotation' : 'annotations'}`
          : 'Download ready',
        { id: toastId }
      );
    } catch (err) {
      console.error('Error exporting document:', err);
      toast.error('Could not prepare the download. Please try again.', {
        id: toastId,
      });
    }
  }, [doc.id]);

  return (
    <>
      <div className="book-card group cursor-pointer">
        <button
          type="button"
          className="absolute inset-0 z-10 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={() => onOpen(doc)}
          aria-label={`Open ${doc.title}`}
        />

        <div className="book-spine relative aspect-3/4 overflow-hidden bg-muted">
          {doc.coverThumbnail ? (
            <img
              src={doc.coverThumbnail}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-secondary">
              <FileText className="h-10 w-10 text-primary/40" />
            </div>
          )}

          {doc.currentPage > 1 && (
            <div
              className="absolute inset-x-0 bottom-0 h-1 bg-black/15"
              aria-hidden
            >
              <div
                className="h-full bg-brass"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}

          <div className="reveal-on-hover absolute top-2 right-2 z-20">
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={`Actions for ${doc.title}`}
                  className="h-8 w-8 rounded-full bg-card/90 shadow-soft backdrop-blur-sm hover:bg-card"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                onClick={(e) => e.stopPropagation()}
              >
                <DropdownMenuItem onClick={handleDownload}>
                  <Download className="mr-2 h-4 w-4" />
                  Download with notes
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsRenameOpen(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setIsDeleteOpen(true)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="space-y-1 p-3.5">
          <h3 className="line-clamp-2 font-reading text-[0.9375rem] leading-snug font-semibold text-foreground">
            {doc.title}
          </h3>
          <p className="text-xs text-muted-foreground">
            {doc.currentPage > 1
              ? `Page ${doc.currentPage} of ${doc.totalPages}`
              : `${doc.totalPages} pages`}
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            Opened{' '}
            {formatDistanceToNow(new Date(doc.lastOpened), {
              addSuffix: true,
            })}
          </p>
        </div>
      </div>

      {/* Rename Dialog */}
      <Dialog open={isRenameOpen} onOpenChange={setIsRenameOpen}>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Rename book</DialogTitle>
          </DialogHeader>
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Book title"
            aria-label="Book title"
            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRenameOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRename}>Rename</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle className="break-all">
              Delete "{doc.title}"?
            </AlertDialogTitle>
            <AlertDialogDescription>
              The PDF and all of its highlights, quotes, notes and bookmarks
              will be removed from this device. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
