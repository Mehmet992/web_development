import type { Book, ReadingStatus } from '../Interfaces/Book';

const BOOKS_STORAGE_KEY = 'bookshelf:v1:books';
const THEME_STORAGE_KEY = 'bookshelf:v1:theme';

const VALID_STATUSES: ReadonlySet<string> = new Set<ReadingStatus>([
  'to-read',
  'reading',
  'completed',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidBook(value: unknown): value is Book {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    typeof value.author === 'string' &&
    typeof value.category === 'string' &&
    typeof value.totalPages === 'number' &&
    Number.isFinite(value.totalPages) &&
    value.totalPages >= 0 &&
    typeof value.currentPage === 'number' &&
    Number.isFinite(value.currentPage) &&
    value.currentPage >= 0 &&
    typeof value.status === 'string' &&
    VALID_STATUSES.has(value.status) &&
    typeof value.rating === 'number' &&
    Number.isFinite(value.rating) &&
    typeof value.notes === 'string' &&
    typeof value.coverUrl === 'string' &&
    (value.publishYear === null || typeof value.publishYear === 'number') &&
    typeof value.isbn === 'string' &&
    typeof value.openLibraryKey === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export function normalizeReadingProgress(
  currentPage: number,
  totalPages: number,
  status: ReadingStatus,
): { currentPage: number; totalPages: number; status: ReadingStatus } {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(totalPages) ? totalPages : 0));
  let safeCurrent = Math.max(0, Math.floor(Number.isFinite(currentPage) ? currentPage : 0));

  if (safeTotal > 0 && safeCurrent > safeTotal) {
    safeCurrent = safeTotal;
  }

  let nextStatus: ReadingStatus = status;

  if (nextStatus === 'completed' && safeTotal > 0) {
    safeCurrent = safeTotal;
  } else if (nextStatus === 'to-read' && safeCurrent > 0) {
    nextStatus = safeTotal > 0 && safeCurrent >= safeTotal ? 'completed' : 'reading';
  } else if (nextStatus === 'reading' && safeTotal > 0 && safeCurrent >= safeTotal) {
    nextStatus = 'completed';
  }

  return {
    currentPage: safeCurrent,
    totalPages: safeTotal,
    status: nextStatus,
  };
}

export function loadBooks(): Book[] {
  try {
    const raw = window.localStorage.getItem(BOOKS_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isValidBook);
  } catch {
    return [];
  }
}

export function saveBooks(books: Book[]): boolean {
  try {
    window.localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
    return true;
  } catch {
    return false;
  }
}

export type ThemeMode = 'light' | 'dark';

export function loadTheme(): ThemeMode | null {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return null;
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage access restrictions
  }
}
