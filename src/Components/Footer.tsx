import { BookOpen, Download, ExternalLink, Library, ShieldCheck, Upload } from 'lucide-react';
import type { AppPage } from '../Interfaces/Book';

interface FooterProps {
  totalBooks: number;
  onNavigate: (page: AppPage) => void;
  onOpenSearch: () => void;
  onOpenManualAdd: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({
  totalBooks,
  onNavigate,
  onOpenSearch,
  onOpenManualAdd,
  onExportJson,
  onTriggerImport,
}: FooterProps) {
  return (
    <footer className="mt-12 border-t border-stone-200/80 dark:border-stone-800/80 bg-white/80 dark:bg-stone-950/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Marka & Açıklama */}
          <div className="space-y-3">
            <a
              href="/"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2.5 group"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-600 text-white shadow-xs group-hover:bg-amber-700 transition">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight text-stone-900 dark:text-stone-100">
                BookShelf
              </span>
            </a>
            <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400 max-w-xs">
              Okuma alışkanlığını düzenle, ilerlemeni takip et ve kendi dijital kitaplığını oluştur.
              Tüm kitap kayıtların cihazında güvenle saklanır.
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-stone-500 dark:text-stone-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Hesap gerektirmez • Yerel veri saklama</span>
            </div>
          </div>

          {/* Gezinme */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100">
              Gezinme
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-stone-600 dark:text-stone-400">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                >
                  Kütüphanem
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('shelf');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                >
                  <Library className="h-3.5 w-3.5" />
                  <span>Kitaplık Rafı</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                >
                  Open Library&apos;de Ara
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenManualAdd}
                  className="hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                >
                  Manuel Kitap Ekle
                </button>
              </li>
            </ul>
          </div>

          {/* Yedekleme & Veri Kaynağı */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100">
              Veri ve Kaynaklar
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-stone-600 dark:text-stone-400">
              <li>
                <button
                  type="button"
                  onClick={onExportJson}
                  disabled={totalBooks === 0}
                  className="inline-flex items-center gap-1.5 hover:text-amber-700 dark:hover:text-amber-400 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Kütüphaneyi JSON Olarak Dışa Aktar</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onTriggerImport}
                  className="inline-flex items-center gap-1.5 hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>JSON Yedeğinden İçe Aktar</span>
                </button>
              </li>
              <li>
                <a
                  href="https://openlibrary.org"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-amber-700 dark:hover:text-amber-400 transition"
                >
                  <span>Open Library Kitap Kataloğu</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-stone-200/70 dark:border-stone-800/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
          <span>© {CURRENT_YEAR} BookShelf. Tüm hakları saklıdır.</span>
          <span>Kitap meta verileri ve kapaklar Open Library tarafından sağlanır.</span>
        </div>
      </div>
    </footer>
  );
}
