import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function AlertBanner({ alert, onClose }) {
  if (!alert || !alert.message) return null;

  const isSuccess = alert.type === 'success';

  return (
    <div
      className={`mb-6 flex items-center justify-between rounded-lg border px-4 py-3 text-sm shadow-sm ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-rose-200 bg-rose-50 text-rose-800'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
        ) : (
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
        )}
        <span className="font-medium">{alert.message}</span>
      </div>
      <button
        onClick={onClose}
        className="ml-4 rounded p-1 hover:bg-black/5"
        aria-label="Close alert"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}