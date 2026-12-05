export type ReadingStatus = 'to-read' | 'reading' | 'completed';

export const BOOK_CATEGORIES = [
  'Roman',
  'Bilim Kurgu',
  'Tarih',
  'Felsefe',
  'Kişisel Gelişim',
  'Yazılım & Teknoloji',
  'Biyografi',
  'Diğer',
] as const;

export type BookCategory = (typeof BOOK_CATEGORIES)[number];

export const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  'to-read': 'Okunacak',
  reading: 'Okunuyor',
  completed: 'Tamamlandı',
};

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  totalPages: number;
  currentPage: number;
  status: ReadingStatus;
  rating: number;
  notes: string;
  coverUrl: string;
  publishYear: number | null;
  isbn: string;
  openLibraryKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookCreateInput {
  title: string;
  author: string;
  category?: string;
  totalPages?: number;
  currentPage?: number;
  status?: ReadingStatus;
  rating?: number;
  notes?: string;
  coverUrl?: string;
  publishYear?: number | null;
  isbn?: string;
  openLibraryKey?: string;
}

export type BookUpdateInput = Partial<Omit<Book, 'id' | 'createdAt'>>;

export interface BookFilter {
  query: string;
  status: ReadingStatus | 'all';
  category: string;
}

export interface OpenLibraryDoc {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  number_of_pages_median?: number;
  cover_i?: number;
  isbn?: string[];
  subject?: string[];
}

export interface OpenLibrarySearchResponse {
  numFound: number;
  start: number;
  docs: OpenLibraryDoc[];
}

export interface BookSearchResult {
  openLibraryKey: string;
  title: string;
  author: string;
  publishYear: number | null;
  totalPages: number;
  coverUrl: string;
  isbn: string;
  suggestedCategory: string;
}

export interface RateLimitStatus {
  remainingInWindow: number;
  maxPerMinute: number;
  retryAfterMs: number;
  isLimited: boolean;
}
