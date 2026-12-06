import { BookOpen } from 'lucide-react';
import { useState } from 'react';

interface BookCoverProps {
  src?: string;
  title: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onImageError?: (failed: boolean) => void;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-16 w-11 rounded-md',
  md: 'h-28 w-20 rounded-lg',
  lg: 'h-36 w-24 rounded-xl',
};

const ICON_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-7 w-7',
};

function isSafeImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function BookCover({
  src = '',
  title,
  size = 'md',
  className = '',
  onImageError,
}: BookCoverProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const cleanSrc = src.trim();
  const canShowImage = cleanSrc.length > 0 && isSafeImageUrl(cleanSrc) && failedSrc !== cleanSrc;

  if (canShowImage) {
    return (
      <img
        src={cleanSrc}
        alt={`${title} kapak görseli`}
        loading="lazy"
        onLoad={() => onImageError?.(false)}
        onError={() => {
          setFailedSrc(cleanSrc);
          onImageError?.(true);
        }}
        className={`${SIZE_CLASSES[size]} shrink-0 object-cover bg-stone-200 dark:bg-stone-800 shadow-sm ring-1 ring-black/5 dark:ring-white/10 ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${SIZE_CLASSES[size]} shrink-0 flex flex-col items-center justify-center bg-gradient-to-br from-amber-100 via-orange-100 to-stone-200 dark:from-amber-950/70 dark:via-stone-800 dark:to-stone-900 text-amber-800 dark:text-amber-300 ring-1 ring-stone-200 dark:ring-stone-700/80 shadow-sm select-none ${className}`}
    >
      <BookOpen className={ICON_SIZES[size]} />
    </div>
  );
}
