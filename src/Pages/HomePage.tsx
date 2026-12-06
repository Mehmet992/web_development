import { AlertTriangle } from 'lucide-react';
import type { Book, BookFilter, BookUpdateInput } from '../Interfaces/Book';
import { BookList } from '../Components/BookList';
import { FilterBar } from '../Components/FilterBar';
import { StatsBar } from '../Components/StatsBar';
import type { BookStats } from '../hooks/useBooks';

interface HomePageProps {
  books: Book[];
  filteredBooks: Book[];
  filter: BookFilter;
  stats: BookStats;
  storageWarning: string | null;
  onChangeFilter: (updater: (prev: BookFilter) => BookFilter) => void;
  onResetFilters: () => void;
  onEdit: (book: Book) => void;
  onUpdate: (id: string, updates: BookUpdateInput) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenSearch: () => void;
  onOpenManualAdd: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
}

export function HomePage({
  books,
  filteredBooks,
  filter,
  stats,
  storageWarning,
  onChangeFilter,
  onResetFilters,
  onEdit,
  onUpdate,
  onToggleFavorite,
  onDelete,
  onOpenSearch,
  onOpenManualAdd,
  onExportJson,
  onTriggerImport,
}: HomePageProps) {
  return (
    <div className="space-y-6">
      {storageWarning && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{storageWarning}</span>
        </div>
      )}

      <StatsBar stats={stats} />

      <FilterBar
        filter={filter}
        stats={stats}
        resultCount={filteredBooks.length}
        onChangeFilter={onChangeFilter}
        onResetFilters={onResetFilters}
        onExportJson={onExportJson}
        onTriggerImport={onTriggerImport}
      />

      <BookList
        books={filteredBooks}
        totalCount={books.length}
        onEdit={onEdit}
        onUpdate={onUpdate}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onOpenSearch={onOpenSearch}
        onOpenManualAdd={onOpenManualAdd}
        onResetFilters={onResetFilters}
      />
    </div>
  );
}
