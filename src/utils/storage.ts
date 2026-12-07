import {
  MAX_BOOK_PAGES,
  MIN_PUBLISH_YEAR,
  type Book,
  type ReadingStatus,
} from '../Interfaces/Book';

const BOOKS_STORAGE_KEY = 'bookshelf:v1:books';
const FAVORITE_ORDER_STORAGE_KEY = 'bookshelf:v1:favorite-order';
const THEME_STORAGE_KEY = 'bookshelf:v1:theme';

const VALID_STATUSES: ReadonlySet<string> = new Set<ReadingStatus>([
  'to-read',
  'reading',
  'completed',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSafeCoverUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeReadingProgress(
  currentPage: number,
  totalPages: number,
  status: ReadingStatus,
): { currentPage: number; totalPages: number; status: ReadingStatus } {
  const safeTotal = Math.min(
    MAX_BOOK_PAGES,
    Math.max(0, Math.floor(Number.isFinite(totalPages) ? totalPages : 0)),
  );
  let safeCurrent = Math.min(
    MAX_BOOK_PAGES,
    Math.max(0, Math.floor(Number.isFinite(currentPage) ? currentPage : 0)),
  );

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

function sanitizeBookRecord(value: unknown): Book | null {
  if (!isRecord(value)) return null;

  if (
    typeof value.id !== 'string' ||
    value.id.trim().length === 0 ||
    typeof value.title !== 'string' ||
    value.title.trim().length === 0
  ) {
    return null;
  }

  const rawStatus =
    typeof value.status === 'string' && VALID_STATUSES.has(value.status)
      ? (value.status as ReadingStatus)
      : 'to-read';

  const rawTotal = typeof value.totalPages === 'number' ? value.totalPages : 0;
  const rawCurrent = typeof value.currentPage === 'number' ? value.currentPage : 0;
  const progress = normalizeReadingProgress(rawCurrent, rawTotal, rawStatus);

  const rawRating = typeof value.rating === 'number' && Number.isFinite(value.rating) ? value.rating : 0;
  const safeRating = Math.min(5, Math.max(0, Math.round(rawRating)));

  const maxYear = new Date().getFullYear() + 1;
  const safePublishYear =
    typeof value.publishYear === 'number' &&
    Number.isInteger(value.publishYear) &&
    value.publishYear >= MIN_PUBLISH_YEAR &&
    value.publishYear <= maxYear
      ? value.publishYear
      : null;

  const rawCover = typeof value.coverUrl === 'string' ? value.coverUrl.trim() : '';
  const now = new Date().toISOString();

  return {
    id: value.id.trim(),
    title: value.title.trim(),
    author:
      typeof value.author === 'string' && value.author.trim().length > 0
        ? value.author.trim()
        : 'Bilinmeyen Yazar',
    category:
      typeof value.category === 'string' && value.category.trim().length > 0
        ? value.category.trim()
        : 'Roman',
    totalPages: progress.totalPages,
    currentPage: progress.currentPage,
    status: progress.status,
    rating: safeRating,
    isFavorite: typeof value.isFavorite === 'boolean' ? value.isFavorite : false,
    notes: typeof value.notes === 'string' ? value.notes.trim() : '',
    coverUrl: isSafeCoverUrl(rawCover) ? rawCover : '',
    publishYear: safePublishYear,
    isbn: typeof value.isbn === 'string' ? value.isbn.trim() : '',
    openLibraryKey: typeof value.openLibraryKey === 'string' ? value.openLibraryKey.trim() : '',
    createdAt: typeof value.createdAt === 'string' && value.createdAt ? value.createdAt : now,
    updatedAt: typeof value.updatedAt === 'string' && value.updatedAt ? value.updatedAt : now,
  };
}

export function loadBooks(): Book[] {
  try {
    const raw = window.localStorage.getItem(BOOKS_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(sanitizeBookRecord)
      .filter((item): item is Book => item !== null);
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

export function loadFavoriteOrder(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITE_ORDER_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  } catch {
    return [];
  }
}

export function saveFavoriteOrder(order: string[]): void {
  try {
    window.localStorage.setItem(FAVORITE_ORDER_STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Ignore storage access restrictions
  }
}

export function serializeBooksExport(books: Book[]): string {
  return JSON.stringify(
    {
      app: 'BookShelf',
      version: 1,
      exportedAt: new Date().toISOString(),
      books,
    },
    null,
    2,
  );
}

export type ImportParseResult =
  | { ok: true; books: Book[] }
  | { ok: false; error: string };

export function parseBooksImport(rawJson: string): ImportParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Geçersiz JSON dosyası. Lütfen geçerli bir BookShelf yedeği seçin.' };
  }

  let candidateList: unknown;
  if (Array.isArray(parsed)) {
    candidateList = parsed;
  } else if (isRecord(parsed) && Array.isArray(parsed.books)) {
    candidateList = parsed.books;
  } else {
    return { ok: false, error: 'Dosya formatı tanınamadı. Kitap listesi bulunamadı.' };
  }

  const validBooks = (candidateList as unknown[])
    .map(sanitizeBookRecord)
    .filter((item): item is Book => item !== null);

  if (validBooks.length === 0) {
    return { ok: false, error: 'Dosyada içe aktarılabilecek geçerli bir kitap kaydı bulunamadı.' };
  }

  return { ok: true, books: validBooks };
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
