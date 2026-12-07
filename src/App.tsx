import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import type {
  AppPage,
  Book,
  BookCreateInput,
  BookSearchResult,
  BookUpdateInput,
} from './Interfaces/Book';
import { BookFormModal } from './Components/BookFormModal';
import { BookSearchModal } from './Components/BookSearchModal';
import { Footer } from './Components/Footer';
import { Navbar } from './Components/Navbar';
import { Toast, type ToastMessage, type ToastTone } from './Components/Toast';
import { HomePage } from './Pages/HomePage';
import { ShelfPage } from './Pages/ShelfPage';
import { useBooks } from './hooks/useBooks';
import { useTheme } from './hooks/useTheme';
import { parseBooksImport, serializeBooksExport } from './utils/storage';

function resolvePageFromPath(pathname: string): AppPage {
  return pathname.replace(/\/+$/, '') === '/raf' ? 'shelf' : 'home';
}

export default function App() {
  const {
    books,
    favoriteBooks,
    filteredBooks,
    filter,
    setFilter,
    resetFilters,
    stats,
    storageWarning,
    addBook,
    updateBook,
    toggleFavorite,
    setFavorite,
    deleteBook,
    swapBooks,
    insertBookAt,
    moveBookByOffset,
    swapFavorites,
    insertFavoriteAt,
    moveFavoriteByOffset,
    importBooks,
    hasOpenLibraryBook,
  } = useBooks();

  const { isDark, toggleTheme } = useTheme();

  const [currentPage, setCurrentPage] = useState<AppPage>(() =>
    resolvePageFromPath(window.location.pathname),
  );
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(resolvePageFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((page: AppPage) => {
    const targetPath = page === 'shelf' ? '/raf' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentPage(page);
  }, []);

  const handleLogoClick = useCallback(() => {
    navigate('home');
    resetFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navigate, resetFilters]);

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

      if (!updated || !target) return;

      if (updates.status === 'completed' && target.status !== 'completed') {
        showToast(`"${target.title}" tamamlandı olarak işaretlendi.`, 'success');
      } else if (
        target.status === 'completed' &&
        updates.status === 'reading' &&
        updates.currentPage === 0
      ) {
        showToast(`"${target.title}" sıfırlandı, yeniden okumaya başlayabilirsin.`, 'info');
      }
    },
    [books, showToast, updateBook],
  );

  const handleToggleFavorite = useCallback(
    (id: string) => {
      const target = books.find((item) => item.id === id);
      if (!target) return;
      const nextFav = !target.isFavorite;
      toggleFavorite(id);
      showToast(
        nextFav
          ? `"${target.title}" favori rafına eklendi.`
          : `"${target.title}" favorilerden çıkarıldı.`,
        'info',
      );
    },
    [books, showToast, toggleFavorite],
  );

  const handleSetFavorite = useCallback(
    (id: string, isFavorite: boolean) => {
      const target = books.find((item) => item.id === id);
      if (!target || target.isFavorite === isFavorite) return;
      setFavorite(id, isFavorite);
      showToast(
        isFavorite
          ? `"${target.title}" favori rafına eklendi.`
          : `"${target.title}" favorilerden çıkarıldı.`,
        'info',
      );
    },
    [books, setFavorite, showToast],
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

  const handleExportJson = useCallback(() => {
    if (books.length === 0) {
      showToast('Dışa aktarılacak kitap bulunamadı.', 'warning');
      return;
    }

    const content = serializeBooksExport(books);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `bookshelf-yedek-${dateStamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    showToast(`${books.length} kitap JSON olarak dışa aktarıldı.`, 'success');
  }, [books, showToast]);

  const handleTriggerImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      try {
        const text = await file.text();
        const parsed = parseBooksImport(text);

        if (!parsed.ok) {
          showToast(parsed.error, 'warning');
          return;
        }

        const summary = importBooks(parsed.books);
        if (summary.added === 0) {
          showToast('Dosyadaki tüm kitaplar kütüphanende zaten mevcut.', 'info');
        } else if (summary.skipped > 0) {
          showToast(
            `${summary.added} kitap içe aktarıldı (${summary.skipped} mükerrer atlandı).`,
            'success',
          );
        } else {
          showToast(`${summary.added} kitap başarıyla içe aktarıldı.`, 'success');
        }
      } catch {
        showToast('Dosya okunamadı. Lütfen geçerli bir JSON dosyası seçin.', 'warning');
      }
    },
    [importBooks, showToast],
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        onLogoClick={handleLogoClick}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenManualAdd={handleOpenManualAdd}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {currentPage === 'shelf' ? (
          <ShelfPage
            books={books}
            favoriteBooks={favoriteBooks}
            onSwapBooks={swapBooks}
            onInsertBookAt={insertBookAt}
            onMoveOffset={moveBookByOffset}
            onSwapFavorites={swapFavorites}
            onInsertFavoriteAt={insertFavoriteAt}
            onMoveFavoriteOffset={moveFavoriteByOffset}
            onToggleFavorite={handleToggleFavorite}
            onSetFavorite={handleSetFavorite}
            onEdit={handleOpenEdit}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenManualAdd={handleOpenManualAdd}
          />
        ) : (
          <HomePage
            books={books}
            filteredBooks={filteredBooks}
            filter={filter}
            stats={stats}
            storageWarning={storageWarning}
            onChangeFilter={setFilter}
            onResetFilters={resetFilters}
            onEdit={handleOpenEdit}
            onUpdate={handleInlineUpdate}
            onToggleFavorite={handleToggleFavorite}
            onDelete={handleDelete}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenManualAdd={handleOpenManualAdd}
            onExportJson={handleExportJson}
            onTriggerImport={handleTriggerImport}
          />
        )}
      </main>

      <Footer
        totalBooks={books.length}
        onNavigate={navigate}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenManualAdd={handleOpenManualAdd}
        onExportJson={handleExportJson}
        onTriggerImport={handleTriggerImport}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportFileChange}
        aria-hidden="true"
        tabIndex={-1}
        className="hidden"
      />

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
