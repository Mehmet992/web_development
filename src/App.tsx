import { BookOpen, CheckCircle2, Cloud, ShieldCheck } from 'lucide-react';

export default function App() {
  const apiUrl = import.meta.env.VITE_OPEN_LIBRARY_API_URL || 'https://openlibrary.org';

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-amber-50 via-stone-50 to-orange-50">
      <section className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-sm ring-1 ring-stone-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-600 text-white shadow-sm">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Faz 1 — Kurulum Doğrulama
            </span>
            <h1 className="text-2xl font-bold text-stone-900">BookShelf</h1>
          </div>
        </div>

        <p className="text-stone-600 leading-relaxed mb-6">
          React + Vite + TypeScript + Tailwind CSS ve Cloudflare Workers Static Assets iskeleti
          başarıyla kuruldu. Onayından sonra Faz 2&apos;de veri modeli, <code>localStorage</code> ve
          rate-limiting korumalı Open Library API katmanına geçeceğiz.
        </p>

        <ul className="space-y-3 text-sm text-stone-700">
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Klasör mimarisi hazır: <code>Components/</code>, <code>Pages/</code>,{' '}
              <code>Interfaces/</code>, <code>hooks/</code>, <code>utils/</code>
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <Cloud className="h-4 w-4 shrink-0 text-orange-500" />
            <span>
              Cloudflare dağıtım yapılandırması hazır: <code>wrangler.jsonc</code> (SPA modu)
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-sky-600" />
            <span>
              Ortam yapılandırması aktif: <code>{apiUrl}</code>
            </span>
          </li>
        </ul>
      </section>
    </main>
  );
}
