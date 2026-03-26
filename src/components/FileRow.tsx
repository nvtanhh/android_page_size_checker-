import { Package, X } from 'lucide-react';

interface Props {
  file: File;
  onRemove: () => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function FileRow({ file, onRemove }: Props) {
  return (
    <div className="flex items-center gap-3.5 border border-border rounded-xl p-4 bg-surface mt-4">
      {/* Icon */}
      <div className="w-10 h-10 rounded-xl bg-blue/10 border border-blue/20 flex items-center justify-center flex-shrink-0">
        <Package size={20} className="text-blue" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-mono text-sm text-text-primary truncate">{file.name}</p>
        <p className="text-xs text-text-muted mt-0.5 font-mono">{formatSize(file.size)}</p>
      </div>

      {/* Remove */}
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        className="w-8 h-8 rounded-lg border border-border flex items-center justify-center flex-shrink-0 hover:bg-fail-bg hover:border-fail transition-all duration-150"
        aria-label="Remove file"
      >
        <X size={15} className="text-text-muted hover:text-fail transition-colors" />
      </button>
    </div>
  );
}
