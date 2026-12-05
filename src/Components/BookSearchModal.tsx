import {
  AlertCircle,
  BookPlus,
  Check,
  Clock,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import type { BookSearchResult } from '../Interfaces/Book';
import { useBookSearch } from '../hooks/useBookSearch';
import { BookCover } from './BookCover';

interface BookSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBook: (result: BookSearchResult) => void;
  hasBook: (openLibraryKey: string) => boolean;
  onSwitchToManual: () => void;
}

export function BookSearchModal({
  isOpen,
  onClose,
  onAddBook,
  hasBook,
  onSwitchToManual,
}: BookSearchModalProps) {
  const {
    query,
    setQuery,
    results,
    isLoading,
    error,
    fromCache,
    rateLimit,
    cooldownSeconds,
    clearSearch,
    retrySearch,
  } = useBookSearch();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasQuery = query.trim().length >= 2;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-search-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-stone-900 shadow-2xl ring-1 ring-stone-200 dark:ring-stone-800 overflow-hidden">
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 px-6 py-4">
          <div>
            <h2
              id="book-search-title"
              className="text-lg font-bold text-stone-900 dark:text-stone-100"
            >
              Open Library&apos;de Kitap Ara
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Kitap adı, yazar veya ISBN ile arayıp tek tıkla kütüphanene ekle.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Arama penceresini kapat"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-200 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-stone-200 dark:border-stone-800 px-6 py-4 space-y-2.5 bg-stone-50/70 dark:bg-stone-950/40">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kitap adı, yazar veya ISBN yazın (en az 2 karakter)..."
              aria-label="Open Library kitap arama"
              className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 pl-10 pr-10 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition"
            />
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Aramayı temizle"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
            <div className="flex items-center gap-3">
              <span>
                Dakikalık istek kotası:{' '}
                <strong className="font-semibold text-stone-700 dark:text-stone-200">
                  {rateLimit.remainingInWindow}/{rateLimit.maxPerMinute}
                </strong>
              </span>
              {fromCache && hasQuery && !isLoading && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="h-3 w-3" />
                  Önbellekten
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToManual();
              }}
              className="inline-flex items-center gap-1 font-medium text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 cursor-pointer"
            >
              <BookPlus className="h-3.5 w-3.5" />
              Manuel ekle
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-900 dark:text-amber-200"
            >
              <div className="flex items-start gap-2.5">
                {cooldownSeconds > 0 ? (
                  <Clock className="h-4 w-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                ) : (
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <div>
                  <p>{error}</p>
                  {cooldownSeconds > 0 && (
                    <p className="text-xs opacity-80 mt-1">
                      Yeni arama için kalan süre: {cooldownSeconds} sn
                    </p>
                  )}
                </div>
              </div>
              {cooldownSeconds === 0 && (
                <button
                  type="button"
                  onClick={retrySearch}
                  className="inline-flex items-center gap-1 shrink-0 rounded-lg bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-200 ring-1 ring-stone-200 dark:ring-stone-700 hover:bg-stone-50 dark:hover:bg-stone-700 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Tekrar Dene
                </button>
              )}
            </div>
          )}

          {isLoading ? (
            <div className="space-y-3" aria-live="polite" aria-busy="true">
              <div className="flex items-center justify-center gap-2 py-2 text-sm text-stone-500 dark:text-stone-400">
                <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                <span>Kitaplar aranıyor...</span>
              </div>
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-4 rounded-xl border border-stone-200 dark:border-stone-800 p-3.5 animate-pulse"
                >
                  <div className="h-16 w-11 rounded-md bg-stone-200 dark:bg-stone-800 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 rounded bg-stone-200 dark:bg-stone-800" />
                    <div className="h-3 w-1/3 rounded bg-stone-200 dark:bg-stone-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : !hasQuery ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 mb-3">
                <Search className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
                Aramak istediğin kitabı yazmaya başla
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-sm">
                Örneğin &ldquo;Clean Code&rdquo;, &ldquo;Dune&rdquo;, &ldquo;Sabahattin Ali&rdquo;
                veya bir ISBN numarası deneyebilirsin.
              </p>
            </div>
          ) : results.length === 0 && !error ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
                &ldquo;{query.trim()}&rdquo; için sonuç bulunamadı
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 mb-4">
                Farklı bir yazım deneyebilir veya kitabı manuel olarak ekleyebilirsin.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToManual();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-semibold text-white transition cursor-pointer"
              >
                <BookPlus className="h-4 w-4" />
                Manuel Kitap Ekle
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {results.map((book) => {
                const alreadyAdded = hasBook(book.openLibraryKey);

                return (
                  <li
                    key={book.openLibraryKey}
                    className="flex items-center gap-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/80 p-3.5 hover:border-amber-300 dark:hover:border-amber-700/70 transition"
                  >
                    <BookCover src={book.coverUrl} title={book.title} size="sm" />

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {book.title}
                      </h3>
                      <p className="truncate text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                        {book.author}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400">
                        <span className="rounded-md bg-stone-100 dark:bg-stone-800 px-2 py-0.5 font-medium text-stone-700 dark:text-stone-300">
                          {book.suggestedCategory}
                        </span>
                        {book.publishYear && <span>{book.publishYear}</span>}
                        {book.totalPages > 0 && <span>{book.totalPages} sayfa</span>}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => onAddBook(book)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        alreadyAdded
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-800 cursor-default'
                          : 'bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white shadow-xs cursor-pointer'
                      }`}
                    >
                      {alreadyAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Rafta
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Rafa Ekle
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
