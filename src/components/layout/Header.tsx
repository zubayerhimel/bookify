import { BookOpen, Menu, Quote, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/library', label: 'Library', icon: BookOpen },
  { path: '/dashboard', label: 'Quotes & Notes', icon: Quote },
];

const HIDDEN_CLIP = 'inset(0 50% 0 50% round 999px)';

const navLinkClass =
  'flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium';

// Desktop nav: an "active" copy of the links sits on top and is clipped down to
// the current item, so moving between pages slides the pill and recolors the
// label in one motion.
function DesktopNav({ pathname }: { pathname: string }) {
  const listRef = useRef<HTMLDivElement>(null);
  const [clip, setClip] = useState(HIDDEN_CLIP);
  // Skip the slide on first paint; only page changes should animate.
  const [animate, setAnimate] = useState(false);
  const activeIndex = navItems.findIndex((item) => item.path === pathname);

  useLayoutEffect(() => {
    const list = listRef.current;
    const update = () => {
      const active =
        list?.querySelectorAll<HTMLElement>('[data-nav-item]')[activeIndex];
      if (!list || !active) {
        setClip(HIDDEN_CLIP);
        return;
      }
      const left = active.offsetLeft;
      const right = list.offsetWidth - (left + active.offsetWidth);
      setClip(`inset(0 ${right}px 0 ${left}px round 999px)`);
    };
    update();
    const frame = requestAnimationFrame(() => setAnimate(true));
    // Webfonts can change label widths after first paint.
    document.fonts?.ready.then(update);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
    };
  }, [activeIndex]);

  return (
    <nav aria-label="Main" className="relative hidden sm:block">
      <div ref={listRef} className="flex items-center gap-1">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            data-nav-item
            aria-current={item.path === pathname ? 'page' : undefined}
            className={cn(
              navLinkClass,
              'text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </div>
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 flex items-center gap-1',
          animate &&
            'transition-[clip-path,opacity] duration-300 ease-(--ease-in-out) motion-reduce:transition-none'
        )}
        style={{ clipPath: clip, opacity: activeIndex === -1 ? 0 : 1 }}
      >
        {navItems.map((item) => (
          <span
            key={item.path}
            className={cn(navLinkClass, 'bg-primary text-primary-foreground')}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </span>
        ))}
      </div>
    </nav>
  );
}

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link
            to="/"
            aria-label="Bookify home"
            className="press rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo wordmarkClassName="hidden sm:block" />
          </Link>

          <DesktopNav pathname={location.pathname} />

          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Main"
            className="fade-scale-in origin-top space-y-1 pb-4 sm:hidden"
          >
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'press flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-secondary'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
