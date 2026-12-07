import { BookOpen, Calendar, Hash, Heart, Pencil, Star, Tag, X } from 'lucide-react';
import { useEffect } from 'react';
import { READING_STATUS_LABELS, type Book, type ReadingStatus } from '../Interfaces/Book';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onEdit: (book: Book) => void;
}

const STATUS_BADGE_STYLES: Record<ReadingStatus, string> = {
  'to-read':
    'bg-stone-100 text-stone-700 ring-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:ring-stone-700',
  reading:
    'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/80',
  completed:
    'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/80',
};

const PROGRESS_BAR_STYLES: Record<ReadingStatus, string> = {
  'to-read': 'bg-stone-400 dark:bg-stone-500',
  reading: 'bg-amber-500 dark:bg-amber-400',
  completed: 'bg-emerald-500 dark:bg-emerald-400',
};

export function BookDetailModal({
  book,
  onClose,
  onToggleFavorite,
  onEdit,
}: BookDetailModalProps) {
  useEffect(() => {
    if (!book) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  const progressPercent =
    book.totalPages > 0 ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100)) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-2xl bg-white dark:bg-stone-900 shadow-2xl ring-1 ring-stone-200 dark:ring-stone-800">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 dark:border-stone-800 bg-white/95 dark:bg-stone-900/95 backdrop-blur-xs px-6 py-4">
          <h2
            id="book-detail-title"
            className="text-base font-bold text-stone-900 dark:text-stone-100 truncate pr-4"
          >
            Kitap Detayları
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Detay penceresini kapat"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-200 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row gap-5">
            <BookCover src={book.coverUrl} title={book.title} size="lg" className="self-start" />

            <div className="min-w-0 flex-1 space-y-2.5">
              <div>
                <h3 className="text-xl font-bold leading-snug text-stone-900 dark:text-stone-100">
                  {book.title}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-stone-600 dark:text-stone-400">
                  {book.author}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${STATUS_BADGE_STYLES[book.status]}`}
                >
                  {READING_STATUS_LABELS[book.status]}
                </span>

                <span className="inline-flex items-center gap-1 rounded-lg bg-stone-100 dark:bg-stone-800 px-2.5 py-1 text-xs font-medium text-stone-700 dark:text-stone-300">
                  <Tag className="h-3 w-3 text-stone-400" />
                  {book.category}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-stone-600 dark:text-stone-400">
                {book.publishYear && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-stone-400" />
                    {book.publishYear}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-stone-400" />
                  {book.totalPages > 0 ? `${book.totalPages} sayfa` : 'Sayfa belirtilmedi'}
                </span>
                {book.isbn && (
                  <span className="inline-flex items-center gap-1">
                    <Hash className="h-3.5 w-3.5 text-stone-400" />
                    {book.isbn}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 pt-1" aria-label="Değerlendirme">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= book.rating
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-stone-300 dark:text-stone-700'
                    }`}
                  />
                ))}
                <span className="ml-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
                  {book.rating > 0 ? `${book.rating} / 5` : 'Puanlanmadı'}
                </span>
              </div>
            </div>
          </div>

          {/* Okuma İlerlemesi */}
          <div className="rounded-xl bg-stone-50 dark:bg-stone-950/60 p-4 ring-1 ring-stone-200/70 dark:ring-stone-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-stone-600 dark:text-stone-400">Okuma İlerlemesi</span>
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                {book.totalPages > 0
                  ? `${book.currentPage} / ${book.totalPages} sayfa (%${progressPercent})`
                  : `${book.currentPage} sayfa okundu`}
              </span>
            </div>
            {book.totalPages > 0 && (
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${PROGRESS_BAR_STYLES[book.status]}`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}
          </div>

          {/* Kişisel Notlar */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Kişisel Notlar
            </h4>
            {book.notes ? (
              <p className="rounded-xl bg-stone-50 dark:bg-stone-950/60 p-3.5 text-sm leading-relaxed text-stone-700 dark:text-stone-300 ring-1 ring-stone-200/70 dark:ring-stone-800 whitespace-pre-line">
                {book.notes}
              </p>
            ) : (
              <p className="text-xs italic text-stone-500 dark:text-stone-400">
                Bu kitap için henüz not eklenmemiş.
              </p>
            )}
          </div>

          {/* Aksiyonlar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={() => onToggleFavorite(book.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                book.isFavorite
                  ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100/80 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800'
                  : 'bg-stone-100 text-stone-700 hover:bg-rose-50 hover:text-rose-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-300'
              }`}
            >
              <Heart className={`h-4 w-4 ${book.isFavorite ? 'fill-current' : ''}`} />
              {book.isFavorite ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              >
                Kapat
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(book);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition cursor-pointer"
              >
                <Pencil className="h-4 w-4" />
                Düzenle
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
