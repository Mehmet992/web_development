import { Check, Heart, Pencil, Plus, RotateCcw, Star, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  MAX_BOOK_PAGES,
  READING_STATUS_LABELS,
  type Book,
  type BookUpdateInput,
  type ReadingStatus,
} from '../Interfaces/Book';
import { BookCover } from './BookCover';

const INLINE_PAGE_REGEX = /^\d{0,5}$/;

type ConfirmAction = 'delete' | 'reread' | null;

interface BookCardProps {
  book: Book;
  onEdit: (book: Book) => void;
  onUpdate: (id: string, updates: BookUpdateInput) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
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

export function BookCard({
  book,
  onEdit,
  onUpdate,
  onToggleFavorite,
  onDelete,
}: BookCardProps) {
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [isEditingPage, setIsEditingPage] = useState(false);
  const [pageDraft, setPageDraft] = useState(String(book.currentPage));

  const progressPercent =
    book.totalPages > 0 ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100)) : 0;

  const openPageEditor = () => {
    setPageDraft(String(book.currentPage));
    setIsEditingPage(true);
  };

  const handlePageSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = Number.parseInt(pageDraft, 10);
    if (!Number.isFinite(parsed) || parsed < 0) return;

    const maxAllowed = book.totalPages > 0 ? book.totalPages : MAX_BOOK_PAGES;
    const clamped = Math.min(parsed, maxAllowed);

    let nextStatus = book.status;
    if (book.status === 'completed' && book.totalPages > 0 && clamped < book.totalPages) {
      nextStatus = clamped === 0 ? 'to-read' : 'reading';
    }

    onUpdate(book.id, { currentPage: clamped, status: nextStatus });
    setIsEditingPage(false);
  };

  const handleQuickIncrement = () => {
    const step = 10;
    const maxAllowed = book.totalPages > 0 ? book.totalPages : MAX_BOOK_PAGES;
    const nextPage = Math.min(maxAllowed, book.currentPage + step);
    onUpdate(book.id, { currentPage: nextPage });
  };

  const handleStatusChange = (nextStatus: ReadingStatus) => {
    if (nextStatus === 'to-read') {
      onUpdate(book.id, { status: 'to-read', currentPage: 0 });
      return;
    }

    if (
      nextStatus === 'reading' &&
      book.status === 'completed' &&
      book.totalPages > 0 &&
      book.currentPage >= book.totalPages
    ) {
      onUpdate(book.id, { status: 'reading', currentPage: 0 });
      return;
    }

    onUpdate(book.id, { status: nextStatus });
  };

  const handleConfirmReread = () => {
    onUpdate(book.id, { status: 'reading', currentPage: 0 });
    setConfirmAction(null);
  };

  const handleRatingClick = (star: number) => {
    onUpdate(book.id, { rating: book.rating === star ? 0 : star });
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl bg-white dark:bg-stone-900 p-5 shadow-xs ring-1 ring-stone-200/90 dark:ring-stone-800 hover:ring-amber-300/80 dark:hover:ring-amber-700/70 hover:shadow-md transition">
      <div>
        <div className="flex gap-4">
          <BookCover src={book.coverUrl} title={book.title} size="md" />

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-bold leading-snug text-stone-900 dark:text-stone-100 line-clamp-2">
                  {book.title}
                </h3>
                <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400 truncate">
                  {book.author}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleFavorite(book.id)}
                aria-label={
                  book.isFavorite
                    ? `${book.title} kitabını favorilerden çıkar`
                    : `${book.title} kitabını favorilere ekle`
                }
                aria-pressed={book.isFavorite}
                title={book.isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                className={`shrink-0 rounded-lg p-1.5 transition hover:scale-110 cursor-pointer ${
                  book.isFavorite
                    ? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50'
                    : 'text-stone-400 hover:bg-stone-100 hover:text-rose-500 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-rose-400'
                }`}
              >
                <Heart className={`h-4 w-4 ${book.isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center rounded-md bg-stone-100 dark:bg-stone-800 px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:text-stone-300">
                {book.category}
              </span>
              {book.publishYear && (
                <span className="text-[11px] text-stone-500 dark:text-stone-400">
                  {book.publishYear}
                </span>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <label htmlFor={`status-${book.id}`} className="sr-only">
                Okuma durumu
              </label>
              <select
                id={`status-${book.id}`}
                value={book.status}
                onChange={(e) => handleStatusChange(e.target.value as ReadingStatus)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition cursor-pointer ${STATUS_BADGE_STYLES[book.status]}`}
              >
                {(Object.entries(READING_STATUS_LABELS) as [ReadingStatus, string][]).map(
                  ([value, label]) => (
                    <option
                      key={value}
                      value={value}
                      className="bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100"
                    >
                      {label}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Okuma İlerlemesi */}
        <div className="mt-4 rounded-xl bg-stone-50 dark:bg-stone-950/60 p-3 ring-1 ring-stone-200/70 dark:ring-stone-800/80">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-stone-600 dark:text-stone-400">
              {book.totalPages > 0 ? (
                <>
                  <strong className="font-semibold text-stone-900 dark:text-stone-100">
                    {book.currentPage}
                  </strong>{' '}
                  / {book.totalPages} sayfa
                </>
              ) : (
                <>
                  <strong className="font-semibold text-stone-900 dark:text-stone-100">
                    {book.currentPage}
                  </strong>{' '}
                  sayfa okundu
                </>
              )}
            </span>

            {book.totalPages > 0 && (
              <span className="font-semibold text-stone-800 dark:text-stone-200">
                %{progressPercent}
              </span>
            )}
          </div>

          {book.totalPages > 0 && (
            <div
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${book.title} okuma ilerlemesi`}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${PROGRESS_BAR_STYLES[book.status]}`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}

          {isEditingPage ? (
            <form onSubmit={handlePageSubmit} className="mt-2.5 flex items-center gap-1.5">
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={pageDraft}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (!INLINE_PAGE_REGEX.test(raw)) return;
                  if (raw !== '' && Number.parseInt(raw, 10) > MAX_BOOK_PAGES) return;
                  setPageDraft(raw);
                }}
                aria-label="Güncel sayfa sayısı"
                autoFocus
                className="w-24 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-2.5 py-1 text-xs text-stone-900 dark:text-stone-100 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Sayfa sayısını kaydet"
                className="inline-flex items-center gap-1 rounded-lg bg-amber-600 hover:bg-amber-700 px-2.5 py-1 text-xs font-semibold text-white transition cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                Kaydet
              </button>
              <button
                type="button"
                onClick={() => setIsEditingPage(false)}
                aria-label="İptal"
                className="rounded-lg p-1 text-stone-500 hover:bg-stone-200/70 dark:text-stone-400 dark:hover:bg-stone-800 transition cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={openPageEditor}
                className="text-xs font-medium text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 transition cursor-pointer"
              >
                Sayfa güncelle
              </button>
              {(book.totalPages === 0 || book.currentPage < book.totalPages) && (
                <button
                  type="button"
                  onClick={handleQuickIncrement}
                  className="inline-flex items-center gap-0.5 rounded-md bg-white dark:bg-stone-800 px-2 py-0.5 text-[11px] font-semibold text-stone-700 dark:text-stone-200 ring-1 ring-stone-200 dark:ring-stone-700 hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  10 sayfa
                </button>
              )}
            </div>
          )}
        </div>

        {/* Kişisel Notlar */}
        {book.notes && (
          <p className="mt-3 text-xs leading-relaxed text-stone-600 dark:text-stone-400 line-clamp-2">
            {book.notes}
          </p>
        )}
      </div>

      {/* Alt Çubuk: Puan + Düzenle / Tekrar Oku / Sil */}
      <div className="mt-4 pt-3.5 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2 min-h-[44px]">
        {confirmAction === 'delete' ? (
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-xs font-medium text-red-600 dark:text-red-400">
              Kitap silinsin mi?
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onDelete(book.id)}
                className="rounded-lg bg-red-600 hover:bg-red-700 px-2.5 py-1 text-xs font-semibold text-white transition cursor-pointer"
              >
                Sil
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-lg px-2 py-1 text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              >
                İptal
              </button>
            </div>
          </div>
        ) : confirmAction === 'reread' ? (
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
              Tekrar okumak istiyor musun?
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleConfirmReread}
                className="rounded-lg bg-amber-600 hover:bg-amber-700 px-2.5 py-1 text-xs font-semibold text-white transition cursor-pointer"
              >
                Evet
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-lg px-2 py-1 text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              >
                İptal
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-0.5 shrink-0" aria-label="Kitap puanı">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= book.rating;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRatingClick(star)}
                    aria-label={`${star} yıldız ver`}
                    aria-pressed={active}
                    className="rounded p-0.5 hover:scale-110 transition cursor-pointer"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        active
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-stone-300 dark:text-stone-700 hover:text-amber-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(book)}
                aria-label={`${book.title} kitabını düzenle`}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Düzenle
              </button>
              {book.status === 'completed' && (
                <button
                  type="button"
                  onClick={() => setConfirmAction('reread')}
                  aria-label={`${book.title} kitabını tekrar oku`}
                  title="Tekrar oku"
                  className="inline-flex items-center justify-center rounded-lg p-1.5 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmAction('delete')}
                aria-label={`${book.title} kitabını sil`}
                title="Kitabı sil"
                className="inline-flex items-center justify-center rounded-lg p-1.5 text-stone-500 dark:text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400 transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
