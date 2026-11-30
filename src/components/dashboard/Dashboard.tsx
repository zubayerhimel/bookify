import { formatDistanceToNow } from 'date-fns';
import {
  ChevronRight,
  Copy,
  Download,
  Quote as QuoteIcon,
  Search,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { triggerDownload } from '@/lib/annotations-transfer';
import {
  deleteNote,
  deleteQuote,
  getAllDocuments,
  getAllNotes,
  getAllQuotes,
} from '@/lib/db/database';
import type { Note, PDFDocument, Quote } from '@/lib/db/types';
import { quotesNotesToMarkdown } from '@/lib/markdown-export';

export function Dashboard() {
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [documents, setDocuments] = useState<PDFDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPdfId, setFilterPdfId] = useState<string>('all');
  const [deleteItem, setDeleteItem] = useState<{
    type: 'quote' | 'note';
    id: string;
  } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [q, n, d] = await Promise.all([
          getAllQuotes(),
          getAllNotes(),
          getAllDocuments(),
        ]);
        setQuotes(q);
        setNotes(n);
        setDocuments(d);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      const matchesPdf = filterPdfId === 'all' || q.pdfId === filterPdfId;
      const matchesSearch =
        !searchQuery ||
        q.text.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesPdf && matchesSearch;
    });
  }, [quotes, filterPdfId, searchQuery]);

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      const matchesPdf = filterPdfId === 'all' || n.pdfId === filterPdfId;
      const matchesSearch =
        !searchQuery ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.linkedText?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesPdf && matchesSearch;
    });
  }, [notes, filterPdfId, searchQuery]);

  const getDocumentTitle = (pdfId: string): string => {
    const doc = documents.find((d) => d.id === pdfId);
    return doc?.title || 'Unknown Document';
  };

  const handleNavigateToPage = (pdfId: string, pageNumber: number) => {
    navigate(`/read/${pdfId}?page=${pageNumber}`);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteItem) return;

    if (deleteItem.type === 'quote') {
      await deleteQuote(deleteItem.id);
      setQuotes((prev) => prev.filter((q) => q.id !== deleteItem.id));
    } else {
      await deleteNote(deleteItem.id);
      setNotes((prev) => prev.filter((n) => n.id !== deleteItem.id));
    }
    setDeleteItem(null);
  };

  const hasExports = filteredQuotes.length > 0 || filteredNotes.length > 0;

  const exportFileName = (): string => {
    if (filterPdfId !== 'all') {
      const title = getDocumentTitle(filterPdfId).replace(
        /[\\/:*?"<>|]+/g,
        '_'
      );
      return `${title || 'quotes-and-notes'}.md`;
    }
    return 'quotes-and-notes.md';
  };

  const handleCopyMarkdown = async () => {
    const markdown = quotesNotesToMarkdown({
      quotes: filteredQuotes,
      notes: filteredNotes,
      documents,
    });
    try {
      await navigator.clipboard.writeText(markdown);
      toast.success('Copied as Markdown');
    } catch {
      toast.error('Could not copy to the clipboard.');
    }
  };

  const handleDownloadMarkdown = () => {
    const markdown = quotesNotesToMarkdown({
      quotes: filteredQuotes,
      notes: filteredNotes,
      documents,
    });
    triggerDownload(
      new Blob([markdown], { type: 'text/markdown' }),
      exportFileName()
    );
    toast.success('Downloaded Markdown');
  };

  const totalCount = quotes.length + notes.length;

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <header className="mb-8 flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-reading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Quotes & Notes
          </h1>
          <p className="mt-2 text-muted-foreground">
            {totalCount === 0
              ? 'Passages you save while reading are collected here.'
              : `${quotes.length} ${quotes.length === 1 ? 'quote' : 'quotes'} and ${notes.length} ${notes.length === 1 ? 'note' : 'notes'} across your library.`}
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="shrink-0 gap-2 self-start rounded-full sm:self-auto"
              disabled={!hasExports}
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleCopyMarkdown}>
              <Copy className="mr-2 h-4 w-4" />
              Copy as Markdown
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDownloadMarkdown}>
              <Download className="mr-2 h-4 w-4" />
              Download .md
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search quotes and notes…"
            aria-label="Search quotes and notes"
            className="pl-9"
          />
        </div>
        <Select value={filterPdfId} onValueChange={setFilterPdfId}>
          <SelectTrigger className="w-full sm:w-56" aria-label="Filter by book">
            <SelectValue placeholder="Filter by book" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All books</SelectItem>
            {documents.map((doc) => (
              <SelectItem key={doc.id} value={doc.id}>
                {doc.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="quotes" className="w-full">
        <TabsList className="mb-6 grid w-full grid-cols-2 sm:w-80">
          <TabsTrigger value="quotes" className="gap-2">
            <QuoteIcon className="h-4 w-4" />
            Quotes
            <span className="text-muted-foreground tabular-nums">
              {filteredQuotes.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="notes" className="gap-2">
            <StickyNote className="h-4 w-4" />
            Notes
            <span className="text-muted-foreground tabular-nums">
              {filteredNotes.length}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quotes">
          {filteredQuotes.length === 0 ? (
            <EmptyState
              type="quotes"
              filtered={quotes.length > 0}
              onBrowse={() => navigate('/library')}
            />
          ) : (
            <ul className="stagger-in space-y-3">
              {filteredQuotes.map((quote, index) => (
                <li
                  key={quote.id}
                  style={{ '--i': index } as React.CSSProperties}
                  className="group rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6"
                >
                  <blockquote className="font-reading text-lg leading-[1.7] text-foreground">
                    <mark className="box-decoration-clone rounded-[3px] bg-reading-highlight/70 px-0.5 text-inherit">
                      {quote.text}
                    </mark>
                  </blockquote>
                  <EntryFooter
                    bookTitle={getDocumentTitle(quote.pdfId)}
                    pageNumber={quote.pageNumber}
                    createdAt={quote.createdAt}
                    onOpen={() =>
                      handleNavigateToPage(quote.pdfId, quote.pageNumber)
                    }
                    onDelete={() =>
                      setDeleteItem({ type: 'quote', id: quote.id })
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="notes">
          {filteredNotes.length === 0 ? (
            <EmptyState
              type="notes"
              filtered={notes.length > 0}
              onBrowse={() => navigate('/library')}
            />
          ) : (
            <ul className="stagger-in space-y-3">
              {filteredNotes.map((note, index) => (
                <li
                  key={note.id}
                  style={{ '--i': index } as React.CSSProperties}
                  className="group rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6"
                >
                  {note.linkedText && (
                    <p className="mb-3 line-clamp-2 border-l-2 border-brass/60 pl-3 font-reading text-sm leading-relaxed text-muted-foreground">
                      {note.linkedText}
                    </p>
                  )}
                  <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                    {note.content}
                  </p>
                  <EntryFooter
                    bookTitle={getDocumentTitle(note.pdfId)}
                    pageNumber={note.pageNumber}
                    createdAt={note.createdAt}
                    onOpen={() =>
                      handleNavigateToPage(note.pdfId, note.pageNumber)
                    }
                    onDelete={() =>
                      setDeleteItem({ type: 'note', id: note.id })
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {deleteItem?.type}?</AlertDialogTitle>
            <AlertDialogDescription>
              The {deleteItem?.type} will be removed from this device. The book
              itself stays in your library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete {deleteItem?.type}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EntryFooter({
  bookTitle,
  pageNumber,
  createdAt,
  onOpen,
  onDelete,
}: {
  bookTitle: string;
  pageNumber: number;
  createdAt: Date;
  onOpen: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3">
      <p className="min-w-0 text-sm text-muted-foreground">
        <span className="font-medium text-foreground/80">{bookTitle}</span>
        <span className="mx-2 text-border">/</span>
        Page {pageNumber}
        <span className="hidden sm:inline">
          <span className="mx-2 text-border">/</span>
          {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
        </span>
      </p>
      <div className="reveal-on-hover flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1 rounded-full px-3"
          onClick={onOpen}
        >
          Open page
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
          onClick={onDelete}
          aria-label="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function EmptyState({
  type,
  filtered,
  onBrowse,
}: {
  type: 'quotes' | 'notes';
  filtered: boolean;
  onBrowse: () => void;
}) {
  if (filtered) {
    return (
      <p className="fade-scale-in py-16 text-center text-muted-foreground">
        No {type} match this search or book.
      </p>
    );
  }

  return (
    <div className="fade-scale-in flex flex-col items-center py-16 text-center">
      <p className="font-reading text-2xl text-foreground">
        {type === 'quotes' ? 'No quotes yet' : 'No notes yet'}
      </p>
      <p className="mt-3 max-w-sm text-muted-foreground">
        {type === 'quotes'
          ? 'Select text in any book and press the quote button. Quotes from every book collect here, ready to search and export.'
          : 'Select text in any book and press the note button. Each note stays linked to its page.'}
      </p>
      <Button
        variant="outline"
        className="mt-6 rounded-full"
        onClick={onBrowse}
      >
        Go to library
      </Button>
    </div>
  );
}
