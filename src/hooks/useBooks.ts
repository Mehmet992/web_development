import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  Book,
  BookCreateInput,
  BookFilter,
  BookUpdateInput,
  ReadingStatus,
} from '../Interfaces/Book';
import { loadBooks, normalizeReadingProgress, saveBooks } from '../utils/storage';

export interface BookStats {
  total: number;
  toRead: number;
  reading: number;
  completed: number;
  totalPagesRead: number;
  averageRating: number;
}

const DEFAULT_FILTER: BookFilter = {
  query: '',
  status: 'all',
  category: 'all',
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

export function useBooks() {
  const [books, setBooks] = useState<Book[]>(() => loadBooks());
  const [filter, setFilter] = useState<BookFilter>(DEFAULT_FILTER);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const booksRef = useRef<Book[]>(books);

  const commitBooks = useCallback((nextBooks: Book[]) => {
    booksRef.current = nextBooks;
    setBooks(nextBooks);
    const saved = saveBooks(nextBooks);
    setStorageWarning(saved ? null : STORAGE_WARNING_MESSAGE);
  }, []);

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
          updatedAt: new Date().toISOString(),
        };
      });

      commitBooks(nextBooks);
      return true;
    },
    [commitBooks],
  );

  const deleteBook = useCallback(
    (id: string): void => {
      const nextBooks = booksRef.current.filter((book) => book.id !== id);
      commitBooks(nextBooks);
    },
    [commitBooks],
  );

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

    return books.filter((book) => {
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
  }, [books, filter]);

  const stats = useMemo<BookStats>(() => {
    let toRead = 0;
    let reading = 0;
    let completed = 0;
    let totalPagesRead = 0;
    let ratingSum = 0;
    let ratedCount = 0;

    for (const book of books) {
      if (book.status === 'to-read') toRead += 1;
      else if (book.status === 'reading') reading += 1;
      else completed += 1;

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
      totalPagesRead,
      averageRating: ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(1)) : 0,
    };
  }, [books]);

  const resetFilters = useCallback(() => {
    setFilter(DEFAULT_FILTER);
  }, []);

  return {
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
  };
}
