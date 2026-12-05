import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useEffect } from 'react';

export type ToastTone = 'success' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: ToastTone;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

const TONE_STYLES: Record<ToastTone, string> = {
  success:
    'border-emerald-200 dark:border-emerald-800/80 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100',
  info: 'border-sky-200 dark:border-sky-800/80 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100',
  warning:
    'border-amber-200 dark:border-amber-800/80 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100',
};

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timerId = window.setTimeout(onDismiss, 3200);
    return () => window.clearTimeout(timerId);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const tone: ToastTone = toast.tone ?? 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm"
    >
      <div
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg ring-1 ring-black/5 dark:ring-white/5 ${TONE_STYLES[tone]}`}
      >
        {tone === 'success' && (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        )}
        {tone === 'info' && (
          <Info className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
        )}
        {tone === 'warning' && (
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        )}
        <p className="text-sm font-medium">{toast.text}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Bildirimi kapat"
          className="ml-1 rounded-md p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 transition cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
