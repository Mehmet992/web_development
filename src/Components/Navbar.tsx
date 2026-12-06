import { BookOpen, Moon, Plus, Search, Sun } from 'lucide-react';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenManualAdd: () => void;
}

export function Navbar({
  isDark,
  onToggleTheme,
  onOpenSearch,
  onOpenManualAdd,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 dark:border-stone-800/80 bg-white/85 dark:bg-stone-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 h-16">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white shadow-xs">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-base sm:text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 leading-none">
              BookShelf
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-stone-500 dark:text-stone-400 mt-0.5">
              Kişisel Kütüphane
            </span>
          </div>
        </div>

        <nav aria-label="Ana işlemler" className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition cursor-pointer"
          >
            <Search className="h-4 w-4" />
            <span>Kitap Ara</span>
          </button>

          <button
            type="button"
            onClick={onOpenManualAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 dark:bg-stone-900 dark:hover:bg-stone-800 px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200 ring-1 ring-stone-200 dark:ring-stone-700/80 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Manuel Ekle</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Aydınlık temaya geç' : 'Karanlık temaya geç'}
            title={isDark ? 'Aydınlık tema' : 'Karanlık tema'}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 ring-1 ring-stone-200/80 dark:ring-stone-800 transition cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
