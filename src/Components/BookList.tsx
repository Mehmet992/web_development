import { BookOpen, BookPlus, RotateCcw, Search } from 'lucide-react';
import type { Book, BookUpdateInput } from '../Interfaces/Book';
import { BookCard } from './BookCard';

interface BookListProps {
  books: Book[];
  totalCount: number;
  onEdit: (book: Book) => void;
  onUpdate: (id: string, updates: BookUpdateInput) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenSearch: () => void;
  onOpenManualAdd: () => void;
  onResetFilters: () => void;
}

export function BookList({
  books,
  totalCount,
  onEdit,
  onUpdate,
  onToggleFavorite,
  onDelete,
  onOpenSearch,
  onOpenManualAdd,
  onResetFilters,
}: BookListProps) {
  if (totalCount === 0) {
    return (
      <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 dark:border-stone-700 bg-white/70 dark:bg-stone-900/50 px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 mb-4">
          <BookOpen className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
          Kütüphanen henüz boş
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-stone-600 dark:text-stone-400">
          Okumak istediğin veya şu an okuduğun kitapları Open Library&apos;den arayıp tek tıkla
          ekleyebilir ya da kendi kayıtlarını oluşturabilirsin.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition cursor-pointer"
          >
            <Search className="h-4 w-4" />
            Open Library&apos;de Ara
          </button>
          <button
            type="button"
            onClick={onOpenManualAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-stone-800 px-4 py-2.5 text-sm font-semibold text-stone-800 dark:text-stone-100 ring-1 ring-stone-300 dark:ring-stone-700 hover:bg-stone-50 dark:hover:bg-stone-700 transition cursor-pointer"
          >
            <BookPlus className="h-4 w-4" />
            Manuel Kitap Ekle
          </button>
        </div>
      </section>
    );
  }

  if (books.length === 0) {
    return (
      <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 dark:border-stone-700 bg-white/70 dark:bg-stone-900/50 px-6 py-14 text-center">
        <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
          Arama ve filtrelere uygun kitap bulunamadı
        </h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Farklı bir anahtar kelime deneyebilir veya aktif filtreleri sıfırlayabilirsin.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-stone-900 dark:bg-stone-100 px-4 py-2 text-xs font-semibold text-white dark:text-stone-900 hover:opacity-90 transition cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Filtreleri Temizle
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Kitap listesi">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            onEdit={onEdit}
            onUpdate={onUpdate}
            onToggleFavorite={onToggleFavorite}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  );
}
