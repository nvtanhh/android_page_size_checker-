interface Props {
  currentFile: string;
  progress: number;
}

export function ProgressPanel({ currentFile, progress }: Props) {
  return (
    <div className="border border-border rounded-xl bg-surface p-6 mt-4 animate-[fadeIn_300ms_ease-out]">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        {/* Spinner */}
        <div className="w-10 h-10 rounded-full border-[3px] border-blue/20 border-t-blue animate-spin flex-shrink-0" />

        <div className="min-w-0">
          <p className="font-medium text-sm text-text-primary">
            {progress < 40 ? 'Extracting archive...' : 'Analyzing ELF headers...'}
          </p>
          <p className="font-mono text-xs text-text-muted mt-0.5 truncate">
            {currentFile}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-elevated rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue to-purple rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Percentage */}
      <p className="text-xs text-text-muted font-mono mt-2 text-right">
        {progress}%
      </p>
    </div>
  );
}
