import axios from 'axios';
import type {
  BookSearchResult,
  OpenLibraryDoc,
  OpenLibrarySearchResponse,
  RateLimitStatus,
} from '../Interfaces/Book';
import { createRateLimiter, createTtlCache } from './rateLimiter';

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const API_BASE_URL = (
  import.meta.env.VITE_OPEN_LIBRARY_API_URL || 'https://openlibrary.org'
).replace(/\/+$/, '');

const COVERS_BASE_URL = (
  import.meta.env.VITE_OPEN_LIBRARY_COVERS_URL || 'https://covers.openlibrary.org'
).replace(/\/+$/, '');

const API_KEY = import.meta.env.VITE_BOOKS_API_KEY?.trim() || '';

export const API_DEBOUNCE_MS = parsePositiveInt(import.meta.env.VITE_API_DEBOUNCE_MS, 400);

const rateLimiter = createRateLimiter({
  minIntervalMs: parsePositiveInt(import.meta.env.VITE_API_MIN_INTERVAL_MS, 1000),
  maxRequestsPerMinute: parsePositiveInt(import.meta.env.VITE_API_MAX_REQUESTS_PER_MINUTE, 30),
});

const searchCache = createTtlCache<BookSearchResult[]>(
  parsePositiveInt(import.meta.env.VITE_API_CACHE_TTL_MS, 300_000),
  50,
);

const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: {
    Accept: 'application/json',
    ...(API_KEY ? { 'X-API-Key': API_KEY } : {}),
  },
});

export type ApiErrorCode = 'RATE_LIMITED' | 'NETWORK_ERROR' | 'SERVER_ERROR' | 'CANCELLED';

export class BookApiError extends Error {
  readonly code: ApiErrorCode;
  readonly retryAfterMs: number;

  constructor(message: string, code: ApiErrorCode, retryAfterMs = 0) {
    super(message);
    this.name = 'BookApiError';
    this.code = code;
    this.retryAfterMs = retryAfterMs;
  }
}

export function buildCoverUrl(coverId?: number, size: 'S' | 'M' | 'L' = 'M'): string {
  if (!coverId || !Number.isFinite(coverId)) return '';
  return `${COVERS_BASE_URL}/b/id/${coverId}-${size}.jpg`;
}

export const FEATURED_BOOKS: BookSearchResult[] = [
  {
    openLibraryKey: '/works/OL893414W',
    title: 'Dune',
    author: 'Frank Herbert',
    publishYear: 1965,
    totalPages: 605,
    coverUrl: buildCoverUrl(11481354, 'M'),
    isbn: '',
    suggestedCategory: 'Bilim Kurgu',
  },
  {
    openLibraryKey: '/works/OL1168083W',
    title: '1984',
    author: 'George Orwell',
    publishYear: 1949,
    totalPages: 314,
    coverUrl: buildCoverUrl(9267242, 'M'),
    isbn: '',
    suggestedCategory: 'Bilim Kurgu',
  },
  {
    openLibraryKey: '/works/OL17075811W',
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    publishYear: 2011,
    totalPages: 456,
    coverUrl: buildCoverUrl(8634250, 'M'),
    isbn: '',
    suggestedCategory: 'Tarih',
  },
  {
    openLibraryKey: '/works/OL796465W',
    title: 'Simyacı',
    author: 'Paulo Coelho',
    publishYear: 1988,
    totalPages: 197,
    coverUrl: buildCoverUrl(7414780, 'M'),
    isbn: '',
    suggestedCategory: 'Roman',
  },
  {
    openLibraryKey: '/works/OL17618370W',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    publishYear: 2008,
    totalPages: 444,
    coverUrl: buildCoverUrl(8065615, 'M'),
    isbn: '',
    suggestedCategory: 'Yazılım & Teknoloji',
  },
  {
    openLibraryKey: '/works/OL166894W',
    title: 'Suç ve Ceza',
    author: 'Fyodor Dostoyevski',
    publishYear: 1866,
    totalPages: 520,
    coverUrl: buildCoverUrl(9411873, 'M'),
    isbn: '',
    suggestedCategory: 'Roman',
  },
];

function inferCategory(subjects?: string[]): string {
  if (!subjects || subjects.length === 0) return 'Roman';

  const joined = subjects.slice(0, 8).join(' ').toLowerCase();

  if (/(software|programming|computer|javascript|python|algorithm|technology)/.test(joined)) {
    return 'Yazılım & Teknoloji';
  }
  if (/(science fiction|sci-fi|dystopia|cyberpunk|fantasy)/.test(joined)) {
    return 'Bilim Kurgu';
  }
  if (/(history|historical|war|empire|civilization)/.test(joined)) {
    return 'Tarih';
  }
  if (/(philosophy|ethics|stoicism|existential)/.test(joined)) {
    return 'Felsefe';
  }
  if (/(biography|autobiography|memoir)/.test(joined)) {
    return 'Biyografi';
  }
  if (/(self-help|psychology|productivity|habits|leadership)/.test(joined)) {
    return 'Kişisel Gelişim';
  }
  if (/(fiction|novel|literature|drama)/.test(joined)) {
    return 'Roman';
  }

  return 'Diğer';
}

function mapDocToSearchResult(doc: OpenLibraryDoc): BookSearchResult {
  return {
    openLibraryKey: doc.key,
    title: doc.title.trim(),
    author: doc.author_name?.[0]?.trim() || 'Bilinmeyen Yazar',
    publishYear: typeof doc.first_publish_year === 'number' ? doc.first_publish_year : null,
    totalPages:
      typeof doc.number_of_pages_median === 'number' && doc.number_of_pages_median > 0
        ? doc.number_of_pages_median
        : 0,
    coverUrl: buildCoverUrl(doc.cover_i, 'M'),
    isbn: doc.isbn?.[0]?.trim() || '',
    suggestedCategory: inferCategory(doc.subject),
  };
}

function parseRetryAfterHeader(headerValue: unknown): number {
  if (typeof headerValue !== 'string' && typeof headerValue !== 'number') {
    return 15_000;
  }

  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds > 0) {
    return seconds * 1000;
  }

  return 15_000;
}

export interface SearchBooksOutcome {
  results: BookSearchResult[];
  fromCache: boolean;
  rateLimit: RateLimitStatus;
}

export async function searchBooks(
  rawQuery: string,
  signal?: AbortSignal,
): Promise<SearchBooksOutcome> {
  const normalizedQuery = rawQuery.trim().replace(/\s+/g, ' ');

  if (normalizedQuery.length < 2) {
    return {
      results: [],
      fromCache: false,
      rateLimit: rateLimiter.getStatus(),
    };
  }

  const cacheKey = normalizedQuery.toLowerCase();
  const cached = searchCache.get(cacheKey);
  if (cached) {
    return {
      results: cached,
      fromCache: true,
      rateLimit: rateLimiter.getStatus(),
    };
  }

  const permit = rateLimiter.consume();
  if (!permit.allowed) {
    const seconds = Math.max(1, Math.ceil(permit.retryAfterMs / 1000));
    throw new BookApiError(
      `Çok sık arama yapıldı. Lütfen ${seconds} saniye sonra tekrar deneyin.`,
      'RATE_LIMITED',
      permit.retryAfterMs,
    );
  }

  try {
    const response = await httpClient.get<OpenLibrarySearchResponse>('/search.json', {
      signal,
      params: {
        q: normalizedQuery,
        limit: 12,
        fields: 'key,title,author_name,first_publish_year,number_of_pages_median,cover_i,subject',
      },
    });

    const docs = Array.isArray(response.data?.docs) ? response.data.docs : [];
    const results = docs
      .filter((doc) => typeof doc.key === 'string' && typeof doc.title === 'string')
      .map(mapDocToSearchResult);

    searchCache.set(cacheKey, results);

    return {
      results,
      fromCache: false,
      rateLimit: rateLimiter.getStatus(),
    };
  } catch (error) {
    if (axios.isCancel(error)) {
      throw new BookApiError('Arama isteği iptal edildi.', 'CANCELLED');
    }

    if (axios.isAxiosError(error)) {
      if (error.response?.status === 429) {
        const retryAfterMs = parseRetryAfterHeader(error.response.headers['retry-after']);
        rateLimiter.applyServerBackoff(retryAfterMs);
        const seconds = Math.max(1, Math.ceil(retryAfterMs / 1000));
        throw new BookApiError(
          `Kitap servisi geçici olarak istek sınırına ulaştı. ${seconds} saniye sonra tekrar deneyin.`,
          'RATE_LIMITED',
          retryAfterMs,
        );
      }

      if (error.response && error.response.status >= 500) {
        throw new BookApiError(
          'Kitap arama servisi şu an yanıt veremiyor. Daha sonra tekrar deneyin.',
          'SERVER_ERROR',
        );
      }
    }

    throw new BookApiError(
      'Kitap arama servisine bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.',
      'NETWORK_ERROR',
    );
  }
}

export function getApiRateLimitStatus(): RateLimitStatus {
  return rateLimiter.getStatus();
}
