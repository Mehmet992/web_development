import { Star, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  BOOK_CATEGORIES,
  READING_STATUS_LABELS,
  type Book,
  type BookCreateInput,
  type ReadingStatus,
} from '../Interfaces/Book';
import { BookCover } from './BookCover';

interface BookFormModalProps {
  isOpen: boolean;
  editingBook?: Book | null;
  onClose: () => void;
  onSubmit: (data: BookCreateInput) => void;
}

interface FormValues {
  title: string;
  author: string;
  category: string;
  status: ReadingStatus;
  totalPages: string;
  currentPage: string;
  rating: number;
  publishYear: string;
  coverUrl: string;
  notes: string;
}

function createInitialValues(book?: Book | null): FormValues {
  if (!book) {
    return {
      title: '',
      author: '',
      category: BOOK_CATEGORIES[0],
      status: 'to-read',
      totalPages: '',
      currentPage: '',
      rating: 0,
      publishYear: '',
      coverUrl: '',
      notes: '',
    };
  }

  return {
    title: book.title,
    author: book.author,
    category: book.category,
    status: book.status,
    totalPages: book.totalPages > 0 ? String(book.totalPages) : '',
    currentPage: book.currentPage > 0 ? String(book.currentPage) : '',
    rating: book.rating,
    publishYear: book.publishYear !== null ? String(book.publishYear) : '',
    coverUrl: book.coverUrl,
    notes: book.notes,
  };
}

function isValidOptionalUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function BookFormModal({
  isOpen,
  editingBook = null,
  onClose,
  onSubmit,
}: BookFormModalProps) {
  if (!isOpen) return null;

  return (
    <BookFormDialog
      key={editingBook ? editingBook.id : 'new-book'}
      editingBook={editingBook}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

interface BookFormDialogProps {
  editingBook: Book | null;
  onClose: () => void;
  onSubmit: (data: BookCreateInput) => void;
}

function BookFormDialog({ editingBook, onClose, onSubmit }: BookFormDialogProps) {
  const [values, setValues] = useState<FormValues>(() => createInitialValues(editingBook));
  const [error, setError] = useState<string | null>(null);

  const isEditing = editingBook !== null;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleStatusChange = (nextStatus: ReadingStatus) => {
    setValues((prev) => {
      const nextCurrent =
        nextStatus === 'completed' && prev.totalPages.trim() ? prev.totalPages : prev.currentPage;
      return {
        ...prev,
        status: nextStatus,
        currentPage: nextCurrent,
      };
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanTitle = values.title.trim();
    if (!cleanTitle) {
      setError('Lütfen kitap adını girin.');
      return;
    }

    if (!isValidOptionalUrl(values.coverUrl)) {
      setError('Kapak görseli için geçerli bir http:// veya https:// bağlantısı girin.');
      return;
    }

    const totalPages = values.totalPages.trim() ? Number.parseInt(values.totalPages, 10) : 0;
    const currentPage = values.currentPage.trim() ? Number.parseInt(values.currentPage, 10) : 0;
    const publishYear = values.publishYear.trim() ? Number.parseInt(values.publishYear, 10) : null;

    if (Number.isNaN(totalPages) || totalPages < 0 || Number.isNaN(currentPage) || currentPage < 0) {
      setError('Sayfa sayıları sıfır veya pozitif tam sayı olmalıdır.');
      return;
    }

    if (totalPages > 0 && currentPage > totalPages) {
      setError('Okunan sayfa sayısı toplam sayfa sayısından büyük olamaz.');
      return;
    }

    if (publishYear !== null && (Number.isNaN(publishYear) || publishYear < 1000 || publishYear > 2100)) {
      setError('Yayın yılı geçerli bir yıl olmalıdır.');
      return;
    }

    setError(null);
    onSubmit({
      title: cleanTitle,
      author: values.author.trim() || 'Bilinmeyen Yazar',
      category: values.category,
      status: values.status,
      totalPages,
      currentPage,
      rating: values.rating,
      publishYear,
      coverUrl: values.coverUrl.trim(),
      notes: values.notes.trim(),
    });
  };

  const inputClass =
    'w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition';

  const labelClass = 'block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-stone-900 shadow-2xl ring-1 ring-stone-200 dark:ring-stone-800">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 dark:border-stone-800 bg-white/95 dark:bg-stone-900/95 backdrop-blur-xs px-6 py-4">
          <h2 id="book-form-title" className="text-lg font-bold text-stone-900 dark:text-stone-100">
            {isEditing ? 'Kitabı Düzenle' : 'Yeni Kitap Ekle'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-200 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="book-title" className={labelClass}>
                Kitap Adı <span className="text-amber-600">*</span>
              </label>
              <input
                id="book-title"
                type="text"
                required
                autoFocus
                value={values.title}
                onChange={(e) => setValues((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Örn. Simyacı"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="book-author" className={labelClass}>
                Yazar
              </label>
              <input
                id="book-author"
                type="text"
                value={values.author}
                onChange={(e) => setValues((prev) => ({ ...prev, author: e.target.value }))}
                placeholder="Örn. Paulo Coelho"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="book-category" className={labelClass}>
                Kategori
              </label>
              <select
                id="book-category"
                value={values.category}
                onChange={(e) => setValues((prev) => ({ ...prev, category: e.target.value }))}
                className={inputClass}
              >
                {BOOK_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="book-status" className={labelClass}>
                Okuma Durumu
              </label>
              <select
                id="book-status"
                value={values.status}
                onChange={(e) => handleStatusChange(e.target.value as ReadingStatus)}
                className={inputClass}
              >
                {(Object.entries(READING_STATUS_LABELS) as [ReadingStatus, string][]).map(
                  ([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div>
              <label htmlFor="book-year" className={labelClass}>
                Yayın Yılı
              </label>
              <input
                id="book-year"
                type="number"
                min={1000}
                max={2100}
                value={values.publishYear}
                onChange={(e) => setValues((prev) => ({ ...prev, publishYear: e.target.value }))}
                placeholder="Örn. 1988"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="book-total-pages" className={labelClass}>
                Toplam Sayfa
              </label>
              <input
                id="book-total-pages"
                type="number"
                min={0}
                value={values.totalPages}
                onChange={(e) => setValues((prev) => ({ ...prev, totalPages: e.target.value }))}
                placeholder="Örn. 208"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="book-current-pages" className={labelClass}>
                Okunan Sayfa
              </label>
              <input
                id="book-current-pages"
                type="number"
                min={0}
                value={values.currentPage}
                onChange={(e) => setValues((prev) => ({ ...prev, currentPage: e.target.value }))}
                placeholder="Örn. 64"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <span className={labelClass}>Değerlendirme</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= values.rating;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      setValues((prev) => ({
                        ...prev,
                        rating: prev.rating === star ? 0 : star,
                      }))
                    }
                    aria-label={`${star} yıldız`}
                    aria-pressed={active}
                    className="rounded-lg p-1.5 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition cursor-pointer"
                  >
                    <Star
                      className={`h-5 w-5 transition ${
                        active
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-stone-300 dark:text-stone-600'
                      }`}
                    />
                  </button>
                );
              })}
              {values.rating > 0 && (
                <button
                  type="button"
                  onClick={() => setValues((prev) => ({ ...prev, rating: 0 }))}
                  className="ml-2 text-xs text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200 cursor-pointer"
                >
                  Temizle
                </button>
              )}
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex-1">
              <label htmlFor="book-cover-url" className={labelClass}>
                Kapak Görseli Bağlantısı (Opsiyonel)
              </label>
              <input
                id="book-cover-url"
                type="url"
                value={values.coverUrl}
                onChange={(e) => setValues((prev) => ({ ...prev, coverUrl: e.target.value }))}
                placeholder="https://covers.openlibrary.org/..."
                className={inputClass}
              />
            </div>
            <div className="pt-5">
              <BookCover src={values.coverUrl} title={values.title || 'Kitap'} size="sm" />
            </div>
          </div>

          <div>
            <label htmlFor="book-notes" className={labelClass}>
              Kişisel Notlar
            </label>
            <textarea
              id="book-notes"
              rows={3}
              value={values.notes}
              onChange={(e) => setValues((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Altını çizdiğin bölümler, alıntılar veya kısa değerlendirmen..."
              className={`${inputClass} resize-y`}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition cursor-pointer"
            >
              {isEditing ? 'Değişiklikleri Kaydet' : 'Rafa Ekle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
