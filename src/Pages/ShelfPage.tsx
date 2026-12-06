import {
  BookOpen,
  BookPlus,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Heart,
  Pencil,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { READING_STATUS_LABELS, type Book } from '../Interfaces/Book';
import { BookCover } from '../Components/BookCover';

interface ShelfPageProps {
  books: Book[];
  onReorder: (sourceId: string, targetId: string) => void;
  onMoveOffset: (id: string, offset: -1 | 1) => void;
  onToggleFavorite: (id: string) => void;
  onEdit: (book: Book) => void;
  onOpenSearch: () => void;
  onOpenManualAdd: () => void;
}

const BOOKS_PER_SHELF = 6;

const STATUS_DOT_STYLES: Record<Book['status'], string> = {
  'to-read': 'bg-stone-400',
  reading: 'bg-amber-500',
  completed: 'bg-emerald-500',
};

function chunkBooks(list: Book[], size: number): Book[][] {
  const chunks: Book[][] = [];
  for (let i = 0; i < list.length; i += size) {
    chunks.push(list.slice(i, i + size));
  }
  return chunks;
}

export function ShelfPage({
  books,
  onReorder,
  onMoveOffset,
  onToggleFavorite,
  onEdit,
  onOpenSearch,
  onOpenManualAdd,
}: ShelfPageProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const favoriteBooks = useMemo(() => books.filter((book) => book.isFavorite), [books]);
  const shelfRows = useMemo(() => chunkBooks(books, BOOKS_PER_SHELF), [books]);
  const selectedBook = useMemo(
    () => books.find((book) => book.id === selectedBookId) ?? null,
    [books, selectedBookId],
  );

  if (books.length === 0) {
    return (
      <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 dark:border-stone-700 bg-white/70 dark:bg-stone-900/50 px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 mb-4">
          <BookOpen className="h-7 w-7" />
        </div>
        <h1 className="text-lg font-bold text-stone-900 dark:text-stone-100">
          Rafların henüz boş
        </h1>
        <p className="mt-1.5 max-w-md text-sm text-stone-600 dark:text-stone-400">
          Kitap eklediğinde burada raflara dizilmiş olarak görebilir, sürükleyip bırakarak kendi
          kitaplık düzenini oluşturabilirsin.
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

  return (
    <div className="space-y-8">
      {/* Üst Başlık */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
            Kitaplık Rafı
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Kitapları sürükleyip bırakarak raf sıranı düzenle, üzerine tıklayıp detaylarını incele.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full bg-amber-50 dark:bg-amber-950/50 px-3 py-1 text-xs font-medium text-amber-800 dark:text-amber-300 ring-1 ring-amber-200/80 dark:ring-amber-800/60">
          <GripVertical className="h-3.5 w-3.5" />
          Sürükle &amp; Bırak aktif
        </span>
      </div>

      {/* Seçili Kitap İnceleme Paneli */}
      {selectedBook && (
        <section
          aria-label="Seçili kitap detayı"
          className="rounded-2xl bg-white dark:bg-stone-900 p-5 shadow-sm ring-1 ring-amber-300/80 dark:ring-amber-700/60 transition-all"
        >
          <div className="flex flex-col sm:flex-row gap-5">
            <BookCover src={selectedBook.coverUrl} title={selectedBook.title} size="lg" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                      {selectedBook.title}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-0.5 text-xs font-medium text-stone-700 dark:text-stone-300">
                      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT_STYLES[selectedBook.status]}`} />
                      {READING_STATUS_LABELS[selectedBook.status]}
                    </span>
                  </div>
                  <p className="text-sm text-stone-600 dark:text-stone-400 mt-0.5">
                    {selectedBook.author}
                    {selectedBook.publishYear ? ` • ${selectedBook.publishYear}` : ''} •{' '}
                    {selectedBook.category}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBookId(null)}
                  aria-label="Detay panelini kapat"
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-stone-600 dark:text-stone-400">
                <span>
                  {selectedBook.totalPages > 0
                    ? `${selectedBook.currentPage} / ${selectedBook.totalPages} sayfa (%${Math.min(
                        100,
                        Math.round((selectedBook.currentPage / selectedBook.totalPages) * 100),
                      )})`
                    : `${selectedBook.currentPage} sayfa okundu`}
                </span>
                {selectedBook.rating > 0 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {selectedBook.rating} / 5
                  </span>
                )}
              </div>

              {selectedBook.notes && (
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed bg-stone-50 dark:bg-stone-950/60 rounded-xl p-3 ring-1 ring-stone-200/70 dark:ring-stone-800">
                  {selectedBook.notes}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(selectedBook.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    selectedBook.isFavorite
                      ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800'
                      : 'bg-stone-100 text-stone-700 hover:bg-rose-50 hover:text-rose-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-300'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${selectedBook.isFavorite ? 'fill-current' : ''}`} />
                  {selectedBook.isFavorite ? 'Favorilerde' : 'Favorilere Ekle'}
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(selectedBook)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Düzenle
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Favori Rafı */}
      <section aria-label="Favori rafı" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <span>Favori Rafım ({favoriteBooks.length})</span>
          </h2>
        </div>

        {favoriteBooks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 dark:border-stone-800 bg-white/60 dark:bg-stone-900/40 px-5 py-6 text-center text-xs text-stone-500 dark:text-stone-400">
            Henüz favori kitap eklemedin. Herhangi bir kitabın üzerindeki kalp ikonuna tıklayarak bu
            özel rafa sabitleyebilirsin.
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-to-b from-rose-50/60 via-amber-50/40 to-stone-100/70 dark:from-stone-900 dark:via-stone-900 dark:to-stone-950 pt-7 px-5 sm:px-7 pb-0 ring-1 ring-rose-200/70 dark:ring-stone-800 overflow-hidden">
            <div className="flex items-end gap-4 sm:gap-6 overflow-x-auto pb-3 pt-4">
              {favoriteBooks.map((book) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setSelectedBookId(book.id)}
                  className="group relative shrink-0 flex flex-col items-center focus:outline-none cursor-pointer"
                >
                  <div className="relative transition-all duration-300 ease-out group-hover:-translate-y-3.5 group-hover:-rotate-1 group-hover:drop-shadow-xl">
                    <BookCover
                      src={book.coverUrl}
                      title={book.title}
                      size="lg"
                      className={
                        selectedBookId === book.id
                          ? 'ring-2 ring-amber-500 ring-offset-2 dark:ring-offset-stone-900'
                          : ''
                      }
                    />
                    <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white shadow-sm">
                      <Heart className="h-3 w-3 fill-current" />
                    </span>
                  </div>
                  <span className="mt-2 max-w-24 truncate text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                    {book.title}
                  </span>
                </button>
              ))}
            </div>
            {/* Ahşap raf tablası */}
            <div className="h-3.5 -mx-5 sm:-mx-7 bg-gradient-to-b from-amber-800 via-amber-900 to-stone-900 dark:from-amber-900 dark:via-stone-800 dark:to-stone-950 shadow-inner border-t border-amber-700/60" />
          </div>
        )}
      </section>

      {/* Tüm Kitaplık Rafları (Sürükle & Bırak) */}
      <section aria-label="Tüm kitaplık rafları" className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
            Tüm Raflar ({books.length} Kitap)
          </h2>
          <span className="text-xs text-stone-500 dark:text-stone-400">
            Sıralama otomatik kaydedilir
          </span>
        </div>

        <div className="space-y-6">
          {shelfRows.map((row, rowIndex) => (
            <div
              key={`shelf-row-${rowIndex}`}
              className="rounded-2xl bg-gradient-to-b from-stone-100/90 via-stone-50 to-amber-50/40 dark:from-stone-900/90 dark:via-stone-900 dark:to-stone-950 pt-7 px-5 sm:px-7 pb-0 ring-1 ring-stone-200/90 dark:ring-stone-800 overflow-hidden"
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 items-end pb-3 pt-2">
                {row.map((book) => {
                  const globalIndex = books.findIndex((b) => b.id === book.id);
                  const isDragging = draggedId === book.id;
                  const isDropTarget = dragOverId === book.id && draggedId !== book.id;
                  const progress =
                    book.totalPages > 0
                      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
                      : 0;

                  return (
                    <div
                      key={book.id}
                      draggable
                      onDragStart={(event) => {
                        setDraggedId(book.id);
                        event.dataTransfer.effectAllowed = 'move';
                        event.dataTransfer.setData('text/plain', book.id);
                      }}
                      onDragOver={(event) => {
                        event.preventDefault();
                        event.dataTransfer.dropEffect = 'move';
                        if (dragOverId !== book.id) {
                          setDragOverId(book.id);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverId === book.id) {
                          setDragOverId(null);
                        }
                      }}
                      onDrop={(event) => {
                        event.preventDefault();
                        const sourceId = draggedId || event.dataTransfer.getData('text/plain');
                        if (sourceId && sourceId !== book.id) {
                          onReorder(sourceId, book.id);
                        }
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      className={`group relative flex flex-col items-center rounded-xl p-2 transition-all duration-300 ${
                        isDragging
                          ? 'opacity-40 scale-95'
                          : isDropTarget
                            ? 'bg-amber-100/80 dark:bg-amber-950/60 ring-2 ring-amber-500 scale-[1.03]'
                            : ''
                      }`}
                    >
                      {/* Hızlı aksiyonlar (hover / odak) */}
                      <div className="mb-1.5 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity">
                        <button
                          type="button"
                          disabled={globalIndex <= 0}
                          onClick={() => onMoveOffset(book.id, -1)}
                          aria-label={`${book.title} kitabını sola kaydır`}
                          title="Sola kaydır"
                          className="rounded-md p-1 text-stone-500 hover:bg-white hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(book.id)}
                          aria-label={
                            book.isFavorite
                              ? `${book.title} favorilerden çıkar`
                              : `${book.title} favorilere ekle`
                          }
                          title={book.isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                          className={`rounded-md p-1 transition cursor-pointer ${
                            book.isFavorite
                              ? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60'
                              : 'text-stone-400 hover:bg-white hover:text-rose-500 dark:hover:bg-stone-800'
                          }`}
                        >
                          <Heart className={`h-3.5 w-3.5 ${book.isFavorite ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          disabled={globalIndex >= books.length - 1}
                          onClick={() => onMoveOffset(book.id, 1)}
                          aria-label={`${book.title} kitabını sağa kaydır`}
                          title="Sağa kaydır"
                          className="rounded-md p-1 text-stone-500 hover:bg-white hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Kitap Kapağı (Raf Üzerinde) */}
                      <button
                        type="button"
                        onClick={() => setSelectedBookId(book.id)}
                        className="relative flex flex-col items-center focus:outline-none cursor-grab active:cursor-grabbing"
                      >
                        <div className="relative transition-all duration-300 ease-out group-hover:-translate-y-3 group-hover:-rotate-1 group-hover:drop-shadow-xl">
                          <BookCover
                            src={book.coverUrl}
                            title={book.title}
                            size="lg"
                            className={
                              selectedBookId === book.id
                                ? 'ring-2 ring-amber-500 ring-offset-2 dark:ring-offset-stone-900'
                                : ''
                            }
                          />

                          {/* Durum noktası */}
                          <span
                            title={READING_STATUS_LABELS[book.status]}
                            className={`absolute bottom-2 left-2 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-stone-900 ${STATUS_DOT_STYLES[book.status]}`}
                          />

                          {/* Mini ilerleme şeridi */}
                          {book.totalPages > 0 && (
                            <div className="absolute bottom-0 inset-x-0 h-1 bg-black/30 rounded-b-xl overflow-hidden">
                              <div
                                className={`h-full ${STATUS_DOT_STYLES[book.status]}`}
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          )}
                        </div>

                        <span className="mt-2.5 max-w-28 truncate text-xs font-semibold text-stone-800 dark:text-stone-200">
                          {book.title}
                        </span>
                        <span className="max-w-28 truncate text-[11px] text-stone-500 dark:text-stone-400">
                          {book.author}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Ahşap raf tablası ve alt gölgesi */}
              <div className="relative -mx-5 sm:-mx-7">
                <div className="h-4 bg-gradient-to-b from-amber-700 via-amber-800 to-amber-950 dark:from-amber-900/90 dark:via-stone-800 dark:to-stone-950 border-t border-amber-600/50 dark:border-amber-700/40 shadow-md" />
                <div className="h-2 bg-gradient-to-b from-black/15 to-transparent dark:from-black/40" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
