import { BookOpen, BookPlus, ChevronLeft, ChevronRight, Heart, Search } from 'lucide-react';
import { useMemo, useState, type DragEvent } from 'react';
import { READING_STATUS_LABELS, type Book } from '../Interfaces/Book';
import { BookCover } from '../Components/BookCover';
import { BookDetailModal } from '../Components/BookDetailModal';

interface ShelfPageProps {
  books: Book[];
  favoriteBooks: Book[];
  onSwapBooks: (sourceId: string, targetId: string) => void;
  onInsertBookAt: (sourceId: string, targetId: string, position: 'before' | 'after') => void;
  onMoveOffset: (id: string, offset: -1 | 1) => void;
  onSwapFavorites: (sourceId: string, targetId: string) => void;
  onInsertFavoriteAt: (sourceId: string, targetId: string, position: 'before' | 'after') => void;
  onMoveFavoriteOffset: (id: string, offset: -1 | 1) => void;
  onToggleFavorite: (id: string) => void;
  onSetFavorite: (id: string, isFavorite: boolean) => void;
  onEdit: (book: Book) => void;
  onOpenSearch: () => void;
  onOpenManualAdd: () => void;
}

type ShelfZone = 'favorites' | 'all';
type DropIntent = 'before' | 'swap' | 'after';

interface DragState {
  bookId: string;
  sourceZone: ShelfZone;
}

interface DropTargetState {
  bookId: string;
  zone: ShelfZone;
  intent: DropIntent;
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

function resolveDropIntent(event: DragEvent<HTMLElement>): DropIntent {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width <= 0) return 'swap';

  const ratio = (event.clientX - rect.left) / rect.width;
  if (ratio < 0.28) return 'before';
  if (ratio > 0.72) return 'after';
  return 'swap';
}

export function ShelfPage({
  books,
  favoriteBooks,
  onSwapBooks,
  onInsertBookAt,
  onMoveOffset,
  onSwapFavorites,
  onInsertFavoriteAt,
  onMoveFavoriteOffset,
  onToggleFavorite,
  onSetFavorite,
  onEdit,
  onOpenSearch,
  onOpenManualAdd,
}: ShelfPageProps) {
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTargetState | null>(null);
  const [isOverFavoriteShelf, setIsOverFavoriteShelf] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const shelfRows = useMemo(() => chunkBooks(books, BOOKS_PER_SHELF), [books]);
  const selectedBook = useMemo(
    () => books.find((book) => book.id === selectedBookId) ?? null,
    [books, selectedBookId],
  );

  const clearDragState = () => {
    setDragState(null);
    setDropTarget(null);
    setIsOverFavoriteShelf(false);
  };

  const handleFavoriteShelfDragOver = (event: DragEvent<HTMLElement>) => {
    if (dragState?.sourceZone === 'favorites') return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    if (!isOverFavoriteShelf) {
      setIsOverFavoriteShelf(true);
    }
    if (dropTarget) {
      setDropTarget(null);
    }
  };

  const handleFavoriteShelfDragLeave = (event: DragEvent<HTMLElement>) => {
    const related = event.relatedTarget as Node | null;
    if (related && event.currentTarget.contains(related)) return;
    setIsOverFavoriteShelf(false);
  };

  const handleFavoriteShelfDrop = (event: DragEvent<HTMLElement>) => {
    if (dragState?.sourceZone === 'favorites') return;
    event.preventDefault();
    const sourceId = dragState?.bookId || event.dataTransfer.getData('text/plain');
    if (sourceId) {
      onSetFavorite(sourceId, true);
    }
    clearDragState();
  };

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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
          Kitaplık Rafı
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Favori rafını ve tüm raflarını birbirinden bağımsız olarak sürükle-bırak ile
          düzenleyebilir, alt raflardan bir kitabı favori rafına sürükleyebilirsin.
        </p>
      </div>

      {/* Favori Rafı (Bağımsız Sıralama + Alt Raflardan Drop Target) */}
      <section aria-label="Favori rafı" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <span>Favori Rafım ({favoriteBooks.length})</span>
          </h2>
          {isOverFavoriteShelf && (
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Favorilere eklemek için bırak
            </span>
          )}
        </div>

        <div
          onDragOver={handleFavoriteShelfDragOver}
          onDragLeave={handleFavoriteShelfDragLeave}
          onDrop={handleFavoriteShelfDrop}
          className={`rounded-2xl transition-all duration-200 overflow-hidden ${
            favoriteBooks.length === 0
              ? `border border-dashed px-5 py-8 text-center text-xs ${
                  isOverFavoriteShelf
                    ? 'border-rose-400 bg-rose-50/80 dark:border-rose-500/80 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 ring-2 ring-rose-400/40'
                    : 'border-stone-300 dark:border-stone-800 bg-white/60 dark:bg-stone-900/40 text-stone-500 dark:text-stone-400'
                }`
              : `bg-gradient-to-b from-rose-50/60 via-amber-50/40 to-stone-100/70 dark:from-stone-900 dark:via-stone-900 dark:to-stone-950 pt-7 px-5 sm:px-7 pb-0 ring-1 ${
                  isOverFavoriteShelf
                    ? 'ring-2 ring-rose-400 dark:ring-rose-500/80 bg-rose-50/90 dark:bg-rose-950/30'
                    : 'ring-rose-200/70 dark:ring-stone-800'
                }`
          }`}
        >
          {favoriteBooks.length === 0 ? (
            <p>
              {isOverFavoriteShelf
                ? 'Kitabı favori rafına eklemek için buraya bırak.'
                : 'Henüz favori kitap eklemedin. Aşağıdaki raflardan bir kitabı buraya sürükleyebilir veya kalp ikonuna tıklayabilirsin.'}
            </p>
          ) : (
            <>
              <div className="flex items-end gap-4 sm:gap-6 overflow-x-auto pb-3 pt-2">
                {favoriteBooks.map((book, favIndex) => {
                  const isDragging =
                    dragState?.sourceZone === 'favorites' && dragState.bookId === book.id;
                  const isTarget =
                    dragState?.sourceZone === 'favorites' &&
                    dropTarget?.zone === 'favorites' &&
                    dropTarget.bookId === book.id &&
                    dragState.bookId !== book.id;
                  const dropIntent = isTarget ? dropTarget.intent : null;

                  return (
                    <div
                      key={book.id}
                      draggable
                      onDragStart={(event) => {
                        setDragState({ bookId: book.id, sourceZone: 'favorites' });
                        event.dataTransfer.effectAllowed = 'move';
                        event.dataTransfer.setData('text/plain', book.id);
                      }}
                      onDragOver={(event) => {
                        if (dragState?.sourceZone !== 'favorites') return;
                        event.preventDefault();
                        event.stopPropagation();
                        event.dataTransfer.dropEffect = 'move';
                        if (dragState.bookId === book.id) return;

                        const intent = resolveDropIntent(event);
                        if (
                          dropTarget?.zone !== 'favorites' ||
                          dropTarget.bookId !== book.id ||
                          dropTarget.intent !== intent
                        ) {
                          setDropTarget({ bookId: book.id, zone: 'favorites', intent });
                        }
                      }}
                      onDragLeave={(event) => {
                        const related = event.relatedTarget as Node | null;
                        if (related && event.currentTarget.contains(related)) return;
                        if (dropTarget?.zone === 'favorites' && dropTarget.bookId === book.id) {
                          setDropTarget(null);
                        }
                      }}
                      onDrop={(event) => {
                        if (dragState?.sourceZone !== 'favorites') return;
                        event.preventDefault();
                        event.stopPropagation();
                        const sourceId = dragState.bookId;
                        if (sourceId && sourceId !== book.id) {
                          const intent = resolveDropIntent(event);
                          if (intent === 'swap') {
                            onSwapFavorites(sourceId, book.id);
                          } else {
                            onInsertFavoriteAt(sourceId, book.id, intent);
                          }
                        }
                        clearDragState();
                      }}
                      onDragEnd={clearDragState}
                      className={`group relative shrink-0 flex flex-col items-center rounded-xl p-2 transition-all duration-200 ${
                        isDragging
                          ? 'opacity-40 scale-95'
                          : dropIntent === 'swap'
                            ? 'bg-rose-100/80 dark:bg-rose-950/60 ring-2 ring-rose-500 scale-[1.03]'
                            : ''
                      }`}
                    >
                      {dropIntent === 'before' && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -left-2.5 top-4 bottom-4 w-1 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.75)]"
                        />
                      )}
                      {dropIntent === 'after' && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-2.5 top-4 bottom-4 w-1 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.75)]"
                        />
                      )}

                      {/* Favori içi hızlı aksiyonlar */}
                      <div className="mb-1.5 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity">
                        <button
                          type="button"
                          disabled={favIndex <= 0}
                          onClick={() => onMoveFavoriteOffset(book.id, -1)}
                          aria-label={`${book.title} favori rafında sola kaydır`}
                          title="Sola kaydır"
                          className="rounded-md p-1 text-stone-500 hover:bg-white hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(book.id)}
                          aria-label={`${book.title} favorilerden çıkar`}
                          title="Favorilerden çıkar"
                          className="rounded-md p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition cursor-pointer"
                        >
                          <Heart className="h-3.5 w-3.5 fill-current" />
                        </button>
                        <button
                          type="button"
                          disabled={favIndex >= favoriteBooks.length - 1}
                          onClick={() => onMoveFavoriteOffset(book.id, 1)}
                          aria-label={`${book.title} favori rafında sağa kaydır`}
                          title="Sağa kaydır"
                          className="rounded-md p-1 text-stone-500 hover:bg-white hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedBookId(book.id)}
                        className="relative flex flex-col items-center focus:outline-none cursor-grab active:cursor-grabbing"
                      >
                        <div className="relative transition-all duration-300 ease-out group-hover:-translate-y-3 group-hover:-rotate-1 group-hover:drop-shadow-xl">
                          <BookCover src={book.coverUrl} title={book.title} size="lg" />
                          <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white shadow-sm">
                            <Heart className="h-3 w-3 fill-current" />
                          </span>
                        </div>
                        <span className="mt-2 max-w-24 truncate text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                          {book.title}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="relative -mx-5 sm:-mx-7">
                <div className="h-3.5 bg-gradient-to-b from-amber-700 via-amber-800 to-amber-950 dark:from-stone-700/90 dark:via-stone-800 dark:to-stone-900 border-t border-amber-600/50 dark:border-stone-600/50 shadow-sm" />
                <div className="h-1.5 bg-gradient-to-b from-black/15 to-transparent dark:from-black/50" />
              </div>
            </>
          )}
        </div>
      </section>

      {/* Tüm Kitaplık Rafları (Bağımsız Araya Bırak / Yer Değiştir) */}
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
                  const isDragging =
                    dragState?.sourceZone === 'all' && dragState.bookId === book.id;
                  const isTarget =
                    dragState?.sourceZone === 'all' &&
                    dropTarget?.zone === 'all' &&
                    dropTarget.bookId === book.id &&
                    dragState.bookId !== book.id;
                  const dropIntent = isTarget ? dropTarget.intent : null;
                  const progress =
                    book.totalPages > 0
                      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
                      : 0;

                  return (
                    <div
                      key={book.id}
                      draggable
                      onDragStart={(event) => {
                        setDragState({ bookId: book.id, sourceZone: 'all' });
                        event.dataTransfer.effectAllowed = 'copyMove';
                        event.dataTransfer.setData('text/plain', book.id);
                      }}
                      onDragOver={(event) => {
                        if (dragState?.sourceZone !== 'all') return;
                        event.preventDefault();
                        event.dataTransfer.dropEffect = 'move';
                        if (dragState.bookId === book.id) return;

                        const intent = resolveDropIntent(event);
                        if (
                          dropTarget?.zone !== 'all' ||
                          dropTarget.bookId !== book.id ||
                          dropTarget.intent !== intent
                        ) {
                          setDropTarget({ bookId: book.id, zone: 'all', intent });
                        }
                      }}
                      onDragLeave={(event) => {
                        const related = event.relatedTarget as Node | null;
                        if (related && event.currentTarget.contains(related)) return;
                        if (dropTarget?.zone === 'all' && dropTarget.bookId === book.id) {
                          setDropTarget(null);
                        }
                      }}
                      onDrop={(event) => {
                        if (dragState?.sourceZone !== 'all') return;
                        event.preventDefault();
                        const sourceId = dragState.bookId || event.dataTransfer.getData('text/plain');
                        if (sourceId && sourceId !== book.id) {
                          const intent = resolveDropIntent(event);
                          if (intent === 'swap') {
                            onSwapBooks(sourceId, book.id);
                          } else {
                            onInsertBookAt(sourceId, book.id, intent);
                          }
                        }
                        clearDragState();
                      }}
                      onDragEnd={clearDragState}
                      className={`group relative flex flex-col items-center rounded-xl p-2 transition-all duration-200 ${
                        isDragging
                          ? 'opacity-40 scale-95'
                          : dropIntent === 'swap'
                            ? 'bg-amber-100/80 dark:bg-amber-950/60 ring-2 ring-amber-500 scale-[1.03]'
                            : ''
                      }`}
                    >
                      {dropIntent === 'before' && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -left-2.5 top-4 bottom-4 w-1 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.75)]"
                        />
                      )}
                      {dropIntent === 'after' && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-2.5 top-4 bottom-4 w-1 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.75)]"
                        />
                      )}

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

                      <button
                        type="button"
                        onClick={() => setSelectedBookId(book.id)}
                        className="relative flex flex-col items-center focus:outline-none cursor-grab active:cursor-grabbing"
                      >
                        <div className="relative transition-all duration-300 ease-out group-hover:-translate-y-3 group-hover:-rotate-1 group-hover:drop-shadow-xl">
                          <BookCover src={book.coverUrl} title={book.title} size="lg" />

                          <span
                            title={READING_STATUS_LABELS[book.status]}
                            className={`absolute bottom-2 left-2 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-stone-900 ${STATUS_DOT_STYLES[book.status]}`}
                          />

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

              <div className="relative -mx-5 sm:-mx-7">
                <div className="h-3.5 bg-gradient-to-b from-amber-700 via-amber-800 to-amber-950 dark:from-stone-700/90 dark:via-stone-800 dark:to-stone-900 border-t border-amber-600/50 dark:border-stone-600/50 shadow-sm" />
                <div className="h-2 bg-gradient-to-b from-black/15 to-transparent dark:from-black/50" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <BookDetailModal
        book={selectedBook}
        onClose={() => setSelectedBookId(null)}
        onToggleFavorite={onToggleFavorite}
        onEdit={onEdit}
      />
    </div>
  );
}
