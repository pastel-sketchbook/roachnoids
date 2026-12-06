import { Sparkles, X } from 'lucide-react'

interface ToastProps {
  message: string
  onDismiss: () => void
}

export function Toast({ message, onDismiss }: ToastProps) {
  return (
    <div
      className="animate-toast-in fixed bottom-5 right-4 z-[70] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-2xl border border-lime-400/40 bg-slate-900/95 px-4 py-3 text-sm font-semibold text-white shadow-2xl shadow-lime-400/10 backdrop-blur-md sm:right-5"
      role="status"
      aria-live="polite"
    >
      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" aria-hidden="true" />
      <span className="pr-2">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded p-0.5 text-slate-400 transition hover:bg-slate-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
