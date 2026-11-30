import {
  Bookmark,
  Download,
  FileDown,
  Highlighter,
  Leaf,
  Moon,
  MoonStar,
  Quote,
  ScrollText,
  Search,
  StickyNote,
  Sun,
  UserX,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Ink = 'yellow' | 'green' | 'blue' | 'pink';

const inks: { id: Ink; label: string; color: string }[] = [
  {
    id: 'yellow',
    label: 'Yellow',
    color: 'hsl(var(--reading-highlight) / 0.7)',
  },
  {
    id: 'green',
    label: 'Green',
    color: 'hsl(var(--reading-highlight-green) / 0.7)',
  },
  {
    id: 'blue',
    label: 'Blue',
    color: 'hsl(var(--reading-highlight-blue) / 0.7)',
  },
  {
    id: 'pink',
    label: 'Pink',
    color: 'hsl(var(--reading-highlight-pink) / 0.7)',
  },
];

const inkColor = (id: Ink) => inks.find((ink) => ink.id === id)?.color;

// Thoreau, Walden (1854), public domain.
const passage = [
  'I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.',
  'I did not wish to live what was not life, living is so dear; nor did I wish to practise resignation, unless it was quite necessary.',
  'I wanted to live deep and suck out all the marrow of life.',
];

function SamplePage() {
  const [activeInk, setActiveInk] = useState<Ink>('yellow');
  const [marks, setMarks] = useState<(Ink | null)[]>(['yellow', null, null]);
  // The first highlight is drawn by the intro animation until the reader touches it.
  const [introPlaying, setIntroPlaying] = useState(true);

  const toggle = (index: number) => {
    if (index === 0) setIntroPlaying(false);
    setMarks((prev) =>
      prev.map((mark, i) =>
        i !== index ? mark : mark === activeInk ? null : activeInk
      )
    );
  };

  return (
    <div className="hero-page relative mx-auto w-full max-w-xl">
      <div
        aria-hidden
        className="ribbon absolute -top-1 right-10 z-10 h-20 w-5 bg-brass shadow-soft"
      />

      <div className="relative rounded-md bg-card px-7 pt-6 pb-7 shadow-book ring-1 ring-border/60 sm:px-10 sm:pt-8 sm:pb-9">
        <p className="font-reading text-xs text-muted-foreground italic">
          Walden
        </p>

        <p className="mt-6 font-reading text-[1.0625rem] leading-[1.75] text-foreground sm:text-lg sm:leading-[1.8]">
          {passage.map((sentence, i) => {
            const mark = marks[i];
            return (
              <span key={sentence}>
                {/* biome-ignore lint/a11y/useSemanticElements: a <button> can't wrap across lines like running text. */}
                <span
                  role="button"
                  tabIndex={0}
                  onClick={() => toggle(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggle(i);
                    }
                  }}
                  aria-pressed={mark !== null}
                  data-inked={mark !== null}
                  style={
                    mark
                      ? ({
                          '--ink-color': inkColor(mark),
                        } as React.CSSProperties)
                      : undefined
                  }
                  className={cn(
                    'ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    i === 0 && introPlaying && 'ink-intro'
                  )}
                >
                  {sentence}
                </span>{' '}
              </span>
            );
          })}
        </p>

        <div className="mt-7">
          <div className="reading-progress">
            <div className="reading-progress-bar" style={{ width: '31%' }} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Page 91, 12 minutes left in this chapter
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Tap a sentence to highlight it.
        </p>
        <fieldset className="flex items-center gap-1.5">
          <legend className="sr-only">Highlighter color</legend>
          {inks.map((ink) => (
            <label
              key={ink.id}
              className="press relative grid h-8 w-8 cursor-pointer place-items-center rounded-full has-focus-visible:ring-2 has-focus-visible:ring-ring"
            >
              <input
                type="radio"
                name="ink"
                value={ink.id}
                checked={activeInk === ink.id}
                onChange={() => setActiveInk(ink.id)}
                className="peer sr-only"
              />
              <span className="sr-only">{ink.label}</span>
              <span
                aria-hidden
                className="h-5 w-5 rounded-full ring-1 ring-foreground/10 transition-transform duration-150 ease-(--ease-out) peer-checked:scale-110 peer-checked:ring-2 peer-checked:ring-foreground/70 peer-checked:ring-offset-2 peer-checked:ring-offset-background"
                style={{ backgroundColor: ink.color }}
              />
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
}

const features = [
  {
    icon: Highlighter,
    title: 'Highlight in four colors',
    body: 'Mark passages as you read. They stay on the page, ready the next time you open the book.',
  },
  {
    icon: Quote,
    title: 'Collect the lines you love',
    body: 'Save a selection as a quote and find every quote from every book in one place.',
  },
  {
    icon: StickyNote,
    title: 'Write in the margin',
    body: 'Attach a note to any passage, so a re-read picks up where your thinking left off.',
  },
  {
    icon: Bookmark,
    title: 'Bookmark and resume',
    body: 'Mark the pages that matter. Every book reopens on the page where you stopped.',
  },
  {
    icon: Search,
    title: 'Find any line',
    body: 'Search the full text and step through every match without losing your place.',
  },
  {
    icon: ScrollText,
    title: 'Follow the outline',
    body: 'Jump between chapters from the table of contents, or read page by page or as one long scroll.',
  },
];

// Fixed palettes so each reading mode renders true to itself, whatever theme the app is in.
const readingModes = [
  {
    name: 'Paper',
    icon: Sun,
    surface: 'hsl(75 12% 94%)',
    ink: 'hsl(151 24% 12%)',
    muted: 'hsl(155 9% 40%)',
    highlight: 'hsl(42 86% 63% / 0.6)',
  },
  {
    name: 'Sepia',
    icon: ScrollText,
    surface: 'hsl(40 34% 90%)',
    ink: 'hsl(28 26% 18%)',
    muted: 'hsl(30 16% 40%)',
    highlight: 'hsl(42 86% 58% / 0.55)',
  },
  {
    name: 'Sage',
    icon: Leaf,
    surface: 'hsl(124 20% 91%)',
    ink: 'hsl(165 30% 13%)',
    muted: 'hsl(155 13% 34%)',
    highlight: 'hsl(46 88% 62% / 0.6)',
  },
  {
    name: 'Night',
    icon: Moon,
    surface: 'hsl(170 22% 8%)',
    ink: 'hsl(44 18% 86%)',
    muted: 'hsl(150 10% 58%)',
    highlight: 'hsl(46 70% 34% / 0.85)',
  },
  {
    name: 'Midnight',
    icon: MoonStar,
    surface: 'hsl(174 24% 4%)',
    ink: 'hsl(44 16% 88%)',
    muted: 'hsl(150 10% 60%)',
    highlight: 'hsl(46 70% 30% / 0.85)',
  },
];

function ReadingModes() {
  const [active, setActive] = useState(0);
  const mode = readingModes[active];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16">
      <div className="max-w-md">
        <h2 className="font-reading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Read in your kind of light.
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Five themes recolor the page itself, not just the buttons around it.
          Bookify remembers the one you chose.
        </p>

        <fieldset className="mt-8 flex flex-wrap gap-2">
          <legend className="sr-only">Reading theme preview</legend>
          {readingModes.map((m, i) => (
            <label
              key={m.name}
              className={cn(
                'press flex h-10 cursor-pointer items-center gap-2 rounded-full border pr-4 pl-1.5 text-sm font-medium transition-[background-color,border-color,color] duration-150 has-focus-visible:ring-2 has-focus-visible:ring-ring',
                i === active
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-card text-foreground hover:border-foreground/40'
              )}
            >
              <input
                type="radio"
                name="reading-mode"
                value={m.name}
                checked={i === active}
                onChange={() => setActive(i)}
                className="sr-only"
              />
              <span
                aria-hidden
                className="grid h-7 w-7 place-items-center rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: m.surface, color: m.ink }}
              >
                <m.icon className="h-3.5 w-3.5" />
              </span>
              {m.name}
            </label>
          ))}
        </fieldset>
      </div>

      <figure
        className="mode-preview rounded-md px-8 py-9 shadow-book ring-1 ring-black/5 sm:px-12 sm:py-12"
        style={{ backgroundColor: mode.surface, color: mode.ink }}
      >
        <p className="text-xs font-medium" style={{ color: mode.muted }}>
          Chapter 2
        </p>
        <p className="mt-2 font-reading text-2xl font-semibold tracking-tight">
          Where I Lived, and What I Lived For
        </p>
        <p className="mt-5 max-w-prose font-reading text-base leading-[1.8]">
          Every morning was a cheerful invitation to make my life of equal
          simplicity, and I may say innocence, with Nature herself.{' '}
          <span
            className="rounded-[2px] px-0.5"
            style={{ backgroundColor: mode.highlight }}
          >
            Morning brings back the heroic ages.
          </span>{' '}
          I have been as sincere a worshipper of Aurora as the Greeks.
        </p>
        <figcaption className="sr-only">
          A sample page in the {mode.name} theme
        </figcaption>
      </figure>
    </div>
  );
}

const ownership = [
  {
    icon: UserX,
    text: 'No account and nothing to sync. Books are read straight from this device.',
  },
  {
    icon: FileDown,
    text: 'Download any book with your highlights and notes written into the PDF.',
  },
  {
    icon: Download,
    text: 'Export your quotes and notes as Markdown whenever you like.',
  },
];

export function Landing() {
  return (
    <div className="landing-root">
      <section className="overflow-hidden">
        <div className="container mx-auto px-4 pt-14 pb-20 sm:pt-20 sm:pb-28">
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
            <div className="hero-reveal max-w-xl">
              <h1 className="font-reading text-[2.75rem] leading-[1.04] font-semibold tracking-[-0.025em] text-foreground sm:text-6xl lg:text-[4.25rem]">
                Read your PDFs the way you read books.
              </h1>

              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
                Bookify keeps your highlights, quotes, notes and place in every
                document. It all stays on this device, and there's no account to
                make.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/library"
                  className={cn(
                    buttonVariants({ size: 'lg' }),
                    'h-12 rounded-full px-7 text-[0.9375rem] shadow-medium'
                  )}
                >
                  Open your library
                </Link>
                <a
                  href="#features"
                  className={cn(
                    buttonVariants({ variant: 'ghost', size: 'lg' }),
                    'h-12 rounded-full px-5 text-[0.9375rem]'
                  )}
                >
                  See what it does
                </a>
              </div>
            </div>

            <SamplePage />
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-20 border-t border-border/70">
        <div className="container mx-auto grid gap-12 px-4 py-20 sm:py-28 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-16">
          <div className="max-w-sm lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-reading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Built for reading closely, not just viewing.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Everything you'd do with a pencil and a paper book, kept with the
              document.
            </p>
          </div>

          <dl className="grid gap-x-12 gap-y-12 sm:grid-cols-2">
            {features.map((feature) => (
              <div key={feature.title} className="max-w-sm">
                <dt className="flex items-center gap-3 font-reading text-xl font-semibold text-foreground">
                  <feature.icon
                    aria-hidden
                    className="h-5 w-5 shrink-0 text-primary"
                  />
                  {feature.title}
                </dt>
                <dd className="mt-2 pl-8 leading-relaxed text-muted-foreground">
                  {feature.body}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-border/70 bg-secondary/50">
        <div className="container mx-auto px-4 py-20 sm:py-28">
          <ReadingModes />
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="container mx-auto grid gap-10 px-4 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-lg">
            <h2 className="font-reading text-3xl font-semibold tracking-tight sm:text-4xl">
              Your library never leaves this device.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-primary-foreground/75">
              Books, highlights, quotes and notes are saved in your browser.
              They're yours to keep, and yours to take with you.
            </p>
          </div>
          <ul className="space-y-6 self-center">
            {ownership.map((item) => (
              <li key={item.text} className="flex gap-4">
                <item.icon
                  aria-hidden
                  className="mt-0.5 h-5 w-5 shrink-0 text-brass"
                />
                <span className="leading-relaxed text-primary-foreground/90">
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="container mx-auto px-4 py-20 text-center sm:py-28">
          <h2 className="font-reading text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Start with one PDF.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-lg text-muted-foreground">
            Drop a file into your library. Bookify saves your place from the
            first page.
          </p>
          <div className="mt-9 flex justify-center">
            <Link
              to="/library"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'h-12 rounded-full px-7 text-[0.9375rem] shadow-medium'
              )}
            >
              Open your library
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/70">
        <div className="container mx-auto flex flex-col items-center justify-between gap-5 px-4 py-8 sm:flex-row">
          <Logo markClassName="h-8 w-8" wordmarkClassName="text-lg" />
          <nav aria-label="Footer" className="flex gap-6 text-sm">
            <Link
              to="/library"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Library
            </Link>
            <Link
              to="/dashboard"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Quotes & Notes
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
