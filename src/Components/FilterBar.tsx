import { ArrowUpDown, Download, Heart, Search, Upload, X } from 'lucide-react';
import {
  BOOK_CATEGORIES,
  READING_STATUS_LABELS,
  SORT_OPTION_LABELS,
  type BookFilter,
  type ReadingStatus,
  type SortOption,
} from '../Interfaces/Book';
import type { BookStats } from '../hooks/useBooks';

interface FilterBarProps {
  filter: BookFilter;
  stats: BookStats;
  resultCount: number;
  onChangeFilter: (updater: (prev: BookFilter) => BookFilter) => void;
  onResetFilters: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
}

const STATUS_TABS: Array<{ value: ReadingStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Tümü' },
  { value: 'reading', label: READING_STATUS_LABELS.reading },
  { value: 'to-read', label: READING_STATUS_LABELS['to-read'] },
  { value: 'completed', label: READING_STATUS_LABELS.completed },
];

export function FilterBar({
  filter,
  stats,
  resultCount,
  onChangeFilter,
  onResetFilters,
  onExportJson,
  onTriggerImport,
}: FilterBarProps) {
  const hasActiveFilters =
    filter.query.trim().length > 0 ||
    filter.status !== 'all' ||
    filter.category !== 'all' ||
    filter.favoritesOnly ||
    filter.sortBy !== 'manual';

  const getTabCount = (status: ReadingStatus | 'all'): number => {
    if (status === 'all') return stats.total;
    if (status === 'to-read') return stats.toRead;
    if (status === 'reading') return stats.reading;
    return stats.completed;
  };

  return (
    <section
      aria-label="Kütüphane filtreleri ve sıralama"
      className="rounded-2xl bg-white dark:bg-stone-900 p-4 shadow-xs ring-1 ring-stone-200/80 dark:ring-stone-800 space-y-3.5"
    >
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="search"
            value={filter.query}
            onChange={(e) =>
              onChangeFilter((prev) => ({
                ...prev,
                query: e.target.value,
              }))
            }
            placeholder="Kütüphanende kitap, yazar veya not ara..."
            aria-label="Kütüphanede ara"
            className="w-full rounded-xl border border-stone-200 dark:border-stone-700/80 bg-stone-50 dark:bg-stone-950/60 pl-10 pr-9 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:border-amber-500 focus:bg-white dark:focus:bg-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition"
          />
          {filter.query && (
            <button
              type="button"
              onClick={() => onChangeFilter((prev) => ({ ...prev, query: '' }))}
              aria-label="Arama metnini temizle"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:w-auto">
          <div className="sm:w-48">
            <label htmlFor="category-filter" className="sr-only">
              Kategoriye göre filtrele
            </label>
            <select
              id="category-filter"
              value={filter.category}
              onChange={(e) =>
                onChangeFilter((prev) => ({
                  ...prev,
                  category: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-stone-200 dark:border-stone-700/80 bg-stone-50 dark:bg-stone-950/60 px-3.5 py-2.5 text-sm text-stone-800 dark:text-stone-200 focus:border-amber-500 focus:bg-white dark:focus:bg-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition cursor-pointer"
            >
              <option value="all">Tüm Kategoriler</option>
              {BOOK_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="relative sm:w-48">
            <label htmlFor="sort-books" className="sr-only">
              Sıralama ölçütü
            </label>
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <select
              id="sort-books"
              value={filter.sortBy}
              onChange={(e) =>
                onChangeFilter((prev) => ({
                  ...prev,
                  sortBy: e.target.value as SortOption,
                }))
              }
              className="w-full rounded-xl border border-stone-200 dark:border-stone-700/80 bg-stone-50 dark:bg-stone-950/60 pl-9 pr-3 py-2.5 text-sm text-stone-800 dark:text-stone-200 focus:border-amber-500 focus:bg-white dark:focus:bg-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition cursor-pointer"
            >
              {(Object.entries(SORT_OPTION_LABELS) as [SortOption, string][]).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <div role="tablist" aria-label="Okuma durumu sekmeleri" className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => {
              const active = filter.status === tab.value;
              const count = getTabCount(tab.value);

              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() =>
                    onChangeFilter((prev) => ({
                      ...prev,
                      status: tab.value,
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-stone-900 text-white dark:bg-amber-600 dark:text-white shadow-xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70 dark:bg-stone-800/80 dark:text-stone-300 dark:hover:bg-stone-800'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-stone-200/80 dark:bg-stone-700 text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={filter.favoritesOnly}
            onClick={() =>
              onChangeFilter((prev) => ({
                ...prev,
                favoritesOnly: !prev.favoritesOnly,
              }))
            }
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filter.favoritesOnly
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-rose-700 dark:bg-stone-800/80 dark:text-stone-300 dark:hover:bg-rose-950/50 dark:hover:text-rose-300'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${filter.favoritesOnly ? 'fill-current' : ''}`} />
            <span>Favoriler</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                filter.favoritesOnly
                  ? 'bg-white/20 text-white'
                  : 'bg-stone-200/80 dark:bg-stone-700 text-stone-600 dark:text-stone-300'
              }`}
            >
              {stats.favorites}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasActiveFilters && (
            <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mr-1">
              <span>{resultCount} sonuç</span>
              <button
                type="button"
                onClick={onResetFilters}
                className="font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 cursor-pointer"
              >
                Sıfırla
              </button>
            </div>
          )}

          <div className="flex items-center gap-1.5 border-l border-stone-200 dark:border-stone-800 pl-2.5">
            <button
              type="button"
              onClick={onExportJson}
              disabled={stats.total === 0}
              title="Kütüphaneyi JSON dosyası olarak indir"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dışa Aktar</span>
            </button>
            <button
              type="button"
              onClick={onTriggerImport}
              title="JSON yedeğinden kitapları içe aktar"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">İçe Aktar</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
