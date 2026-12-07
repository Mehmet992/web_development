import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  Book,
  BookCreateInput,
  BookFilter,
  BookUpdateInput,
  ReadingStatus,
} from '../Interfaces/Book';
import {
  loadBooks,
  loadFavoriteOrder,
  normalizeReadingProgress,
  saveBooks,
  saveFavoriteOrder,
} from '../utils/storage';

export interface BookStats {
  total: number;
  toRead: number;
  reading: number;
  completed: number;
  favorites: number;
  totalPagesRead: number;
  averageRating: number;
}

export interface ImportSummary {
  added: number;
  skipped: number;
}

const DEFAULT_FILTER: BookFilter = {
  query: '',
  status: 'all',
  category: 'all',
  favoritesOnly: false,
  sortBy: 'manual',
};

const STORAGE_WARNING_MESSAGE =
  'Tarayıcı depolama alanı dolu veya kısıtlı olduğu için değişiklikler kaydedilemedi.';

function clampRating(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.min(5, Math.max(0, Math.round(value)));
}

function generateBookId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getProgressRatio(book: Book): number {
  if (book.totalPages > 0) {
    return Math.min(1, book.currentPage / book.totalPages);
  }
  if (book.status === 'completed') return 1;
  if (book.status === 'reading') return 0.5;
  return 0;
}

function syncFavoriteOrder(currentOrder: string[], bookList: Book[]): string[] {
  const favoriteIdSet = new Set(bookList.filter((b) => b.isFavorite).map((b) => b.id));
  const seen = new Set<string>();
  const nextOrder: string[] = [];

  for (const id of currentOrder) {
    if (favoriteIdSet.has(id) && !seen.has(id)) {
      seen.add(id);
      nextOrder.push(id);
    }
  }

  for (const book of bookList) {
    if (book.isFavorite && !seen.has(book.id)) {
      seen.add(book.id);
      nextOrder.push(book.id);
    }
  }

  return nextOrder;
}

export function useBooks() {
  const [books, setBooks] = useState<Book[]>(() => loadBooks());
  const [favoriteOrder, setFavoriteOrder] = useState<string[]>(() =>
    syncFavoriteOrder(loadFavoriteOrder(), loadBooks()),
  );
  const [filter, setFilter] = useState<BookFilter>(DEFAULT_FILTER);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const booksRef = useRef<Book[]>(books);
  const favoriteOrderRef = useRef<string[]>(favoriteOrder);

  const commitFavoriteOrder = useCallback((nextOrder: string[]) => {
    favoriteOrderRef.current = nextOrder;
    setFavoriteOrder(nextOrder);
    saveFavoriteOrder(nextOrder);
  }, []);

  const commitBooks = useCallback(
    (nextBooks: Book[]) => {
      booksRef.current = nextBooks;
      setBooks(nextBooks);
      const saved = saveBooks(nextBooks);
      setStorageWarning(saved ? null : STORAGE_WARNING_MESSAGE);

      const syncedOrder = syncFavoriteOrder(favoriteOrderRef.current, nextBooks);
      const orderChanged =
        syncedOrder.length !== favoriteOrderRef.current.length ||
        syncedOrder.some((id, idx) => id !== favoriteOrderRef.current[idx]);

      if (orderChanged) {
        commitFavoriteOrder(syncedOrder);
      }
    },
    [commitFavoriteOrder],
  );

  const addBook = useCallback(
    (input: BookCreateInput): Book | null => {
      const cleanTitle = input.title.trim();
      if (!cleanTitle) return null;

      const cleanAuthor = input.author.trim() || 'Bilinmeyen Yazar';
      const initialStatus: ReadingStatus = input.status ?? 'to-read';
      const progress = normalizeReadingProgress(
        input.currentPage ?? 0,
        input.totalPages ?? 0,
        initialStatus,
      );

      const now = new Date().toISOString();

      const newBook: Book = {
        id: generateBookId(),
        title: cleanTitle,
        author: cleanAuthor,
        category: input.category?.trim() || 'Roman',
        totalPages: progress.totalPages,
        currentPage: progress.currentPage,
        status: progress.status,
        rating: clampRating(input.rating),
        isFavorite: Boolean(input.isFavorite),
        notes: input.notes?.trim() ?? '',
        coverUrl: input.coverUrl?.trim() ?? '',
        publishYear: input.publishYear ?? null,
        isbn: input.isbn?.trim() ?? '',
        openLibraryKey: input.openLibraryKey?.trim() ?? '',
        createdAt: now,
        updatedAt: now,
      };

      commitBooks([newBook, ...booksRef.current]);
      return newBook;
    },
    [commitBooks],
  );

  const updateBook = useCallback(
    (id: string, updates: BookUpdateInput): boolean => {
      if (updates.title !== undefined && !updates.title.trim()) {
        return false;
      }

      if (!booksRef.current.some((book) => book.id === id)) {
        return false;
      }

      const nextBooks = booksRef.current.map((book) => {
        if (book.id !== id) return book;

        const nextTitle = updates.title !== undefined ? updates.title.trim() : book.title;
        const nextAuthor =
          updates.author !== undefined
            ? updates.author.trim() || 'Bilinmeyen Yazar'
            : book.author;

        const progress = normalizeReadingProgress(
          updates.currentPage ?? book.currentPage,
          updates.totalPages ?? book.totalPages,
          updates.status ?? book.status,
        );

        return {
          ...book,
          ...updates,
          title: nextTitle,
          author: nextAuthor,
          category:
            updates.category !== undefined ? updates.category.trim() || 'Diğer' : book.category,
          notes: updates.notes !== undefined ? updates.notes.trim() : book.notes,
          coverUrl: updates.coverUrl !== undefined ? updates.coverUrl.trim() : book.coverUrl,
          isbn: updates.isbn !== undefined ? updates.isbn.trim() : book.isbn,
          totalPages: progress.totalPages,
          currentPage: progress.currentPage,
          status: progress.status,
          rating: updates.rating !== undefined ? clampRating(updates.rating) : book.rating,
          isFavorite:
            updates.isFavorite !== undefined ? Boolean(updates.isFavorite) : book.isFavorite,
          updatedAt: new Date().toISOString(),
        };
      });

      commitBooks(nextBooks);
      return true;
    },
    [commitBooks],
  );

  const toggleFavorite = useCallback(
    (id: string): boolean => {
      const target = booksRef.current.find((book) => book.id === id);
      if (!target) return false;
      return updateBook(id, { isFavorite: !target.isFavorite });
    },
    [updateBook],
  );

  const setFavorite = useCallback(
    (id: string, isFavorite: boolean): boolean => {
      const target = booksRef.current.find((book) => book.id === id);
      if (!target || target.isFavorite === isFavorite) return false;
      return updateBook(id, { isFavorite });
    },
    [updateBook],
  );

  const deleteBook = useCallback(
    (id: string): void => {
      const nextBooks = booksRef.current.filter((book) => book.id !== id);
      commitBooks(nextBooks);
    },
    [commitBooks],
  );

  const swapBooks = useCallback(
    (sourceId: string, targetId: string): void => {
      if (sourceId === targetId) return;

      const list = [...booksRef.current];
      const sourceIndex = list.findIndex((book) => book.id === sourceId);
      const targetIndex = list.findIndex((book) => book.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1) return;

      const temp = list[sourceIndex];
      list[sourceIndex] = list[targetIndex];
      list[targetIndex] = temp;
      commitBooks(list);
    },
    [commitBooks],
  );

  const insertBookAt = useCallback(
    (sourceId: string, targetId: string, position: 'before' | 'after'): void => {
      if (sourceId === targetId) return;

      const list = [...booksRef.current];
      const sourceIndex = list.findIndex((book) => book.id === sourceId);
      if (sourceIndex === -1) return;

      const [moved] = list.splice(sourceIndex, 1);
      const newTargetIndex = list.findIndex((book) => book.id === targetId);
      if (newTargetIndex === -1) return;

      const insertIndex = position === 'before' ? newTargetIndex : newTargetIndex + 1;
      list.splice(insertIndex, 0, moved);
      commitBooks(list);
    },
    [commitBooks],
  );

  const moveBookByOffset = useCallback(
    (id: string, offset: -1 | 1): void => {
      const list = [...booksRef.current];
      const index = list.findIndex((book) => book.id === id);
      if (index === -1) return;

      const targetIndex = index + offset;
      if (targetIndex < 0 || targetIndex >= list.length) return;

      const [moved] = list.splice(index, 1);
      list.splice(targetIndex, 0, moved);
      commitBooks(list);
    },
    [commitBooks],
  );

  const swapFavorites = useCallback(
    (sourceId: string, targetId: string): void => {
      if (sourceId === targetId) return;

      const order = [...favoriteOrderRef.current];
      const sourceIndex = order.indexOf(sourceId);
      const targetIndex = order.indexOf(targetId);
      if (sourceIndex === -1 || targetIndex === -1) return;

      const temp = order[sourceIndex];
      order[sourceIndex] = order[targetIndex];
      order[targetIndex] = temp;
      commitFavoriteOrder(order);
    },
    [commitFavoriteOrder],
  );

  const insertFavoriteAt = useCallback(
    (sourceId: string, targetId: string, position: 'before' | 'after'): void => {
      if (sourceId === targetId) return;

      const order = [...favoriteOrderRef.current];
      const sourceIndex = order.indexOf(sourceId);
      if (sourceIndex === -1) return;

      const [moved] = order.splice(sourceIndex, 1);
      const newTargetIndex = order.indexOf(targetId);
      if (newTargetIndex === -1) return;

      const insertIndex = position === 'before' ? newTargetIndex : newTargetIndex + 1;
      order.splice(insertIndex, 0, moved);
      commitFavoriteOrder(order);
    },
    [commitFavoriteOrder],
  );

  const moveFavoriteByOffset = useCallback(
    (id: string, offset: -1 | 1): void => {
      const order = [...favoriteOrderRef.current];
      const index = order.indexOf(id);
      if (index === -1) return;

      const targetIndex = index + offset;
      if (targetIndex < 0 || targetIndex >= order.length) return;

      const [moved] = order.splice(index, 1);
      order.splice(targetIndex, 0, moved);
      commitFavoriteOrder(order);
    },
    [commitFavoriteOrder],
  );

  const importBooks = useCallback(
    (incoming: Book[]): ImportSummary => {
      const existingIds = new Set(booksRef.current.map((b) => b.id));
      const existingKeys = new Set(
        booksRef.current.map((b) => b.openLibraryKey).filter((k) => k.length > 0),
      );
      const existingSignatures = new Set(
        booksRef.current.map(
          (b) => `${b.title.toLocaleLowerCase('tr-TR')}::${b.author.toLocaleLowerCase('tr-TR')}`,
        ),
      );

      const toAdd: Book[] = [];
      let skipped = 0;

      for (const item of incoming) {
        const signature = `${item.title.toLocaleLowerCase('tr-TR')}::${item.author.toLocaleLowerCase('tr-TR')}`;
        const isDuplicate =
          existingIds.has(item.id) ||
          (item.openLibraryKey.length > 0 && existingKeys.has(item.openLibraryKey)) ||
          existingSignatures.has(signature);

        if (isDuplicate) {
          skipped += 1;
          continue;
        }

        existingIds.add(item.id);
        if (item.openLibraryKey) existingKeys.add(item.openLibraryKey);
        existingSignatures.add(signature);
        toAdd.push(item);
      }

      if (toAdd.length > 0) {
        commitBooks([...toAdd, ...booksRef.current]);
      }

      return { added: toAdd.length, skipped };
    },
    [commitBooks],
  );

  const favoriteBooks = useMemo(() => {
    const bookMap = new Map(books.map((book) => [book.id, book]));
    return favoriteOrder
      .map((id) => bookMap.get(id))
      .filter((book): book is Book => book !== undefined && book.isFavorite);
  }, [books, favoriteOrder]);

  const openLibraryKeySet = useMemo(() => {
    const keys = new Set<string>();
    for (const book of books) {
      if (book.openLibraryKey) {
        keys.add(book.openLibraryKey);
      }
    }
    return keys;
  }, [books]);

  const hasOpenLibraryBook = useCallback(
    (openLibraryKey: string): boolean => {
      if (!openLibraryKey) return false;
      return openLibraryKeySet.has(openLibraryKey);
    },
    [openLibraryKeySet],
  );

  const filteredBooks = useMemo(() => {
    const searchTerm = filter.query.trim().toLocaleLowerCase('tr-TR');

    const matched = books.filter((book) => {
      if (filter.favoritesOnly && !book.isFavorite) {
        return false;
      }

      if (filter.status !== 'all' && book.status !== filter.status) {
        return false;
      }

      if (filter.category !== 'all' && book.category !== filter.category) {
        return false;
      }

      if (!searchTerm) return true;

      const haystack = `${book.title} ${book.author} ${book.category} ${book.notes}`.toLocaleLowerCase(
        'tr-TR',
      );
      return haystack.includes(searchTerm);
    });

    if (filter.sortBy === 'manual') {
      return matched;
    }

    const sorted = [...matched];
    sorted.sort((a, b) => {
      switch (filter.sortBy) {
        case 'newest':
          return b.createdAt.localeCompare(a.createdAt);
        case 'title-asc':
          return a.title.localeCompare(b.title, 'tr-TR');
        case 'rating-desc':
          if (b.rating !== a.rating) return b.rating - a.rating;
          return a.title.localeCompare(b.title, 'tr-TR');
        case 'progress-desc': {
          const diff = getProgressRatio(b) - getProgressRatio(a);
          if (diff !== 0) return diff;
          return b.currentPage - a.currentPage;
        }
        default:
          return 0;
      }
    });

    return sorted;
  }, [books, filter]);

  const stats = useMemo<BookStats>(() => {
    let toRead = 0;
    let reading = 0;
    let completed = 0;
    let favorites = 0;
    let totalPagesRead = 0;
    let ratingSum = 0;
    let ratedCount = 0;

    for (const book of books) {
      if (book.status === 'to-read') toRead += 1;
      else if (book.status === 'reading') reading += 1;
      else completed += 1;

      if (book.isFavorite) favorites += 1;
      totalPagesRead += book.currentPage;

      if (book.rating > 0) {
        ratingSum += book.rating;
        ratedCount += 1;
      }
    }

    return {
      total: books.length,
      toRead,
      reading,
      completed,
      favorites,
      totalPagesRead,
      averageRating: ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(1)) : 0,
    };
  }, [books]);

  const resetFilters = useCallback(() => {
    setFilter(DEFAULT_FILTER);
  }, []);

  return {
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
  };
}
