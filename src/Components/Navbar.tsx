import { BookOpen, LayoutGrid, Library, Moon, Plus, Search, Sun } from 'lucide-react';
import type { AppPage } from '../Interfaces/Book';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  onLogoClick: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenManualAdd: () => void;
}

export function Navbar({
  currentPage,
  onNavigate,
  onLogoClick,
  isDark,
  onToggleTheme,
  onOpenSearch,
  onOpenManualAdd,
}: NavbarProps) {
  const navItemClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
      active
        ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800/80 dark:hover:text-stone-100'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 dark:border-stone-800/80 bg-white/85 dark:bg-stone-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 h-16">
        <div className="flex items-center gap-5 min-w-0">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onLogoClick();
            }}
            aria-label="BookShelf ana sayfasına dön"
            className="group flex items-center gap-2.5 min-w-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white shadow-xs group-hover:bg-amber-700 transition">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-base sm:text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 leading-none group-hover:text-amber-700 dark:group-hover:text-amber-400 transition">
                BookShelf
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-stone-500 dark:text-stone-400 mt-0.5">
                Kişisel Kütüphane
              </span>
            </div>
          </a>

          <nav aria-label="Sayfalar" className="hidden md:flex items-center gap-1">
            <button
              type="button"
              aria-current={currentPage === 'home' ? 'page' : undefined}
              onClick={() => onNavigate('home')}
              className={navItemClass(currentPage === 'home')}
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Kütüphanem</span>
            </button>
            <button
              type="button"
              aria-current={currentPage === 'shelf' ? 'page' : undefined}
              onClick={() => onNavigate('shelf')}
              className={navItemClass(currentPage === 'shelf')}
            >
              <Library className="h-4 w-4" />
              <span>Kitaplık Rafı</span>
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2">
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
        </div>
      </div>

      {/* Mobil sayfa geçiş çubuğu */}
      <nav
        aria-label="Mobil sayfa gezinmesi"
        className="flex md:hidden items-center gap-1.5 border-t border-stone-200/70 dark:border-stone-800/70 px-4 py-2"
      >
        <button
          type="button"
          aria-current={currentPage === 'home' ? 'page' : undefined}
          onClick={() => onNavigate('home')}
          className={`flex-1 justify-center ${navItemClass(currentPage === 'home')}`}
        >
          <LayoutGrid className="h-4 w-4" />
          <span>Kütüphanem</span>
        </button>
        <button
          type="button"
          aria-current={currentPage === 'shelf' ? 'page' : undefined}
          onClick={() => onNavigate('shelf')}
          className={`flex-1 justify-center ${navItemClass(currentPage === 'shelf')}`}
        >
          <Library className="h-4 w-4" />
          <span>Kitaplık Rafı</span>
        </button>
      </nav>
    </header>
  );
}
