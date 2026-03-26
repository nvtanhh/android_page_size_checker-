import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  message: string;
  onRetry: () => void;
}

export function ErrorCard({ message, onRetry }: Props) {
  return (
    <div className="border border-fail/40 rounded-xl bg-fail-bg p-6 text-center">
      <div className="w-12 h-12 rounded-full bg-fail/20 border border-fail/30 flex items-center justify-center mx-auto mb-4">
        <AlertCircle size={24} className="text-fail" />
      </div>
      <h3 className="font-semibold text-fail text-sm mb-2">Analysis Failed</h3>
      <p className="text-text-secondary text-sm mb-5 max-w-md mx-auto">{message}</p>
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-2 px-5 py-2.5 border border-border rounded-lg text-sm font-medium hover:border-blue hover:text-blue transition-all duration-150"
      >
        <RefreshCw size={15} />
        Try Again
      </button>
    </div>
  );
}
