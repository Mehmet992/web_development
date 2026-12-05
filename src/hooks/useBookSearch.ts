import { useCallback, useEffect, useRef, useState } from 'react';
import type { BookSearchResult, RateLimitStatus } from '../Interfaces/Book';
import {
  API_DEBOUNCE_MS,
  BookApiError,
  getApiRateLimitStatus,
  searchBooks,
} from '../utils/api';

export function useBookSearch() {
  const [query, setQueryState] = useState('');
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [rateLimit, setRateLimit] = useState<RateLimitStatus>(() => getApiRateLimitStatus());
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const abortControllerRef = useRef<AbortController | null>(null);

  const executeSearch = useCallback(async (searchText: string) => {
    const cleaned = searchText.trim();
    if (cleaned.length < 2) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const outcome = await searchBooks(cleaned, controller.signal);
      if (controller.signal.aborted) return;

      setResults(outcome.results);
      setFromCache(outcome.fromCache);
      setRateLimit(outcome.rateLimit);
      setCooldownSeconds(0);
    } catch (err) {
      if (err instanceof BookApiError && err.code === 'CANCELLED') {
        return;
      }

      if (err instanceof BookApiError) {
        setError(err.message);
        if (err.code === 'RATE_LIMITED' && err.retryAfterMs > 0) {
          setCooldownSeconds(Math.max(1, Math.ceil(err.retryAfterMs / 1000)));
        }
      } else {
        setError('Arama sırasında beklenmeyen bir hata oluştu.');
      }

      setRateLimit(getApiRateLimitStatus());
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  const setQuery = useCallback((nextValue: string) => {
    setQueryState(nextValue);

    if (nextValue.trim().length < 2) {
      abortControllerRef.current?.abort();
      setResults([]);
      setError(null);
      setFromCache(false);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const cleaned = query.trim();
    if (cleaned.length < 2) return;

    const timerId = window.setTimeout(() => {
      void executeSearch(cleaned);
    }, API_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [query, executeSearch]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;

    const intervalId = window.setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          setRateLimit(getApiRateLimitStatus());
          setError(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [cooldownSeconds]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const clearSearch = useCallback(() => {
    abortControllerRef.current?.abort();
    setQueryState('');
    setResults([]);
    setError(null);
    setFromCache(false);
    setIsLoading(false);
  }, []);

  const retrySearch = useCallback(() => {
    if (cooldownSeconds > 0) return;
    void executeSearch(query);
  }, [cooldownSeconds, executeSearch, query]);

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    fromCache,
    rateLimit,
    cooldownSeconds,
    clearSearch,
    retrySearch,
  };
}
