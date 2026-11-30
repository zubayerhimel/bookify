import { cn } from '@/lib/utils';

interface LogoMarkProps {
  className?: string;
}

export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn('h-9 w-9 shrink-0', className)}
    >
      <rect width="64" height="64" rx="15" fill="#21594A" />
      <path
        d="M32 20.6C26 16.8 18.8 15.9 10.5 17.4v26.2c8.3-1.5 15.5-.6 21.5 3.2 6-3.8 13.2-4.7 21.5-3.2V17.4C45.2 15.9 38 16.8 32 20.6z"
        fill="#FAF8F2"
      />
      <path
        d="M14.5 24.6c4.3-.6 8.2-.2 12 1.2M14.5 30.2c4.3-.6 8.2-.2 12 1.2M14.5 35.8c4.3-.6 8.2-.2 12 1.2M37.5 25.8c3.8-1.4 7.7-1.8 12-1.2M37.5 37c3.8-1.4 7.7-1.8 12-1.2"
        fill="none"
        stroke="#21594A"
        strokeOpacity={0.28}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <path
        d="M37.5 31.4c3.8-1.4 7.7-1.8 12-1.2"
        fill="none"
        stroke="#F2C14E"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <path d="M29.4 19.6h5.2v35.2L32 52l-2.6 2.8z" fill="#C98F3A" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
}

export function Logo({ className, markClassName, wordmarkClassName }: LogoProps) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className={markClassName} />
      <span
        className={cn(
          'font-reading text-xl font-semibold tracking-tight text-foreground',
          wordmarkClassName
        )}
      >
        Bookify
      </span>
    </span>
  );
}
