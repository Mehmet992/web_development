import { BookMarked, BookOpenCheck, Flame, Library, Star } from 'lucide-react';
import type { BookStats } from '../hooks/useBooks';

interface StatsBarProps {
  stats: BookStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <section aria-label="Okuma istatistikleri" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      <div className="rounded-2xl bg-white dark:bg-stone-900 p-4 shadow-xs ring-1 ring-stone-200/80 dark:ring-stone-800">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Toplam Kitap
          </span>
          <Library className="h-4 w-4 text-stone-400 dark:text-stone-500" />
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
          {stats.total}
        </p>
        <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
          {stats.toRead} okunacak sırada
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-stone-900 p-4 shadow-xs ring-1 ring-stone-200/80 dark:ring-stone-800">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">Okunuyor</span>
          <Flame className="h-4 w-4 text-amber-500" />
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
          {stats.reading}
        </p>
        <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
          Aktif devam eden
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-stone-900 p-4 shadow-xs ring-1 ring-stone-200/80 dark:ring-stone-800">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">Tamamlandı</span>
          <BookOpenCheck className="h-4 w-4 text-emerald-500" />
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
          {stats.completed}
        </p>
        <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
          {stats.total > 0
            ? `%${Math.round((stats.completed / stats.total) * 100)} tamamlanma`
            : 'Henüz tamamlanan yok'}
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-stone-900 p-4 shadow-xs ring-1 ring-stone-200/80 dark:ring-stone-800">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Okunan Sayfa
          </span>
          <BookMarked className="h-4 w-4 text-sky-500" />
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
          {stats.totalPagesRead.toLocaleString('tr-TR')}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-stone-500 dark:text-stone-400">
          {stats.averageRating > 0 ? (
            <>
              <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
              <span>Ortalama {stats.averageRating} / 5</span>
            </>
          ) : (
            <span>Puan bekleniyor</span>
          )}
        </p>
      </div>
    </section>
  );
}
