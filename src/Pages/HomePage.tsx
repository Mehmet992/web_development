import { AlertTriangle } from 'lucide-react';
import { useCallback, useState } from 'react';
import type {
  Book,
  BookCreateInput,
  BookSearchResult,
  BookUpdateInput,
} from '../Interfaces/Book';
import { BookFormModal } from '../Components/BookFormModal';
import { BookList } from '../Components/BookList';
import { BookSearchModal } from '../Components/BookSearchModal';
import { FilterBar } from '../Components/FilterBar';
import { Navbar } from '../Components/Navbar';
import { StatsBar } from '../Components/StatsBar';
import { Toast, type ToastMessage, type ToastTone } from '../Components/Toast';
import { useBooks } from '../hooks/useBooks';
import { useTheme } from '../hooks/useTheme';

export function HomePage() {
  const {
    books,
    filteredBooks,
    filter,
    setFilter,
    resetFilters,
    stats,
    storageWarning,
    addBook,
    updateBook,
    deleteBook,
    hasOpenLibraryBook,
  } = useBooks();

  const { isDark, toggleTheme } = useTheme();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastTone = 'success') => {
    setToast({ id: `${Date.now()}`, text, tone });
  }, []);

  const handleOpenManualAdd = useCallback(() => {
    setEditingBook(null);
    setIsFormOpen(true);
  }, []);

  const handleOpenEdit = useCallback((book: Book) => {
    setEditingBook(book);
    setIsFormOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setEditingBook(null);
  }, []);

  const handleFormSubmit = useCallback(
    (data: BookCreateInput) => {
      if (editingBook) {
        const updated = updateBook(editingBook.id, data);
        if (updated) {
          showToast(`"${data.title}" güncellendi.`, 'info');
        }
      } else {
        const created = addBook(data);
        if (created) {
          showToast(`"${created.title}" kütüphanene eklendi.`, 'success');
        }
      }
      handleCloseForm();
    },
    [addBook, editingBook, handleCloseForm, showToast, updateBook],
  );

  const handleAddFromSearch = useCallback(
    (result: BookSearchResult) => {
      const created = addBook({
        title: result.title,
        author: result.author,
        category: result.suggestedCategory,
        totalPages: result.totalPages,
        publishYear: result.publishYear,
        coverUrl: result.coverUrl,
        isbn: result.isbn,
        openLibraryKey: result.openLibraryKey,
        status: 'to-read',
      });

      if (created) {
        showToast(`"${created.title}" kütüphanene eklendi.`, 'success');
      }
    },
    [addBook, showToast],
  );

  const handleInlineUpdate = useCallback(
    (id: string, updates: BookUpdateInput) => {
      const target = books.find((item) => item.id === id);
      const updated = updateBook(id, updates);

      if (updated && target && updates.status === 'completed' && target.status !== 'completed') {
        showToast(`"${target.title}" tamamlandı olarak işaretlendi.`, 'success');
      }
    },
    [books, showToast, updateBook],
  );

  const handleDelete = useCallback(
    (id: string) => {
      const target = books.find((item) => item.id === id);
      deleteBook(id);
      if (target) {
        showToast(`"${target.title}" kütüphanenden kaldırıldı.`, 'warning');
      }
    },
    [books, deleteBook, showToast],
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenManualAdd={handleOpenManualAdd}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {storageWarning && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{storageWarning}</span>
          </div>
        )}

        <StatsBar stats={stats} />

        <FilterBar
          filter={filter}
          stats={stats}
          resultCount={filteredBooks.length}
          onChangeFilter={setFilter}
          onResetFilters={resetFilters}
        />

        <BookList
          books={filteredBooks}
          totalCount={books.length}
          onEdit={handleOpenEdit}
          onUpdate={handleInlineUpdate}
          onDelete={handleDelete}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenManualAdd={handleOpenManualAdd}
          onResetFilters={resetFilters}
        />
      </main>

      <footer className="border-t border-stone-200/80 dark:border-stone-800/80 py-5 mt-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
          <span>BookShelf — Kişisel Kütüphane ve Okuma Takipçisi</span>
          <span>
            Kitap verileri{' '}
            <a
              href="https://openlibrary.org"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-stone-700 dark:text-stone-300 underline decoration-stone-300 dark:decoration-stone-700 hover:text-amber-600 dark:hover:text-amber-400"
            >
              Open Library
            </a>{' '}
            üzerinden sağlanır.
          </span>
        </div>
      </footer>

      <BookSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onAddBook={handleAddFromSearch}
        hasBook={hasOpenLibraryBook}
        onSwitchToManual={handleOpenManualAdd}
      />

      <BookFormModal
        isOpen={isFormOpen}
        editingBook={editingBook}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
