import { useState } from 'react';
import { FileArchive, ChevronDown } from 'lucide-react';
import type { ElfAnalysisResult } from '../lib/types';
import { ElfSegmentTable } from './ElfSegmentTable';

interface Props {
  result: ElfAnalysisResult;
  defaultExpanded?: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

const STATUS_LABELS = {
  pass: 'PASS',
  fail: 'FAIL',
  warn: 'WARN',
};

export function ResultCard({ result, defaultExpanded = false }: Props) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const borderClass =
    result.overallStatus === 'pass'
      ? 'border-l-pass'
      : result.overallStatus === 'fail'
      ? 'border-l-fail'
      : 'border-l-warn';

  const dotClass =
    result.overallStatus === 'pass'
      ? 'bg-pass shadow-[0_0_8px_rgba(63,185,80,0.6)]'
      : result.overallStatus === 'fail'
      ? 'bg-fail shadow-[0_0_8px_rgba(248,81,73,0.6)]'
      : 'bg-warn shadow-[0_0_8px_rgba(210,153,34,0.6)]';

  const tagClass =
    result.overallStatus === 'pass'
      ? 'bg-pass-bg border-pass/40 text-pass'
      : result.overallStatus === 'fail'
      ? 'bg-fail-bg border-fail/40 text-fail'
      : 'bg-warn-bg border-warn/40 text-warn';

  const hasError = !!result.errorMessage;

  return (
    <div className={`border border-border border-l-[3px] rounded-xl bg-surface overflow-hidden ${borderClass}`}>
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-elevated transition-colors duration-150 text-left"
        aria-expanded={expanded}
      >
        {/* Status dot */}
        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dotClass}`} />

        {/* Icon */}
        <div className="w-8 h-8 rounded-lg bg-elevated flex items-center justify-center flex-shrink-0">
          <FileArchive size={16} className="text-blue" />
        </div>

        {/* File info */}
        <div className="flex-1 min-w-0">
          <p className="font-mono text-sm text-text-primary truncate">{result.fileName}</p>
          {result.filePath && (
            <p className="font-mono text-[11px] text-text-muted truncate mt-0.5">
              {result.filePath}
            </p>
          )}
          {hasError && (
            <p className="text-xs text-text-secondary mt-1 truncate">{result.errorMessage}</p>
          )}
        </div>

        {/* Size */}
        <p className="font-mono text-xs text-text-muted flex-shrink-0 hidden sm:block">
          {formatSize(result.fileSize)}
        </p>

        {/* Status tag */}
        <span
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex-shrink-0 ${tagClass}`}
        >
          {STATUS_LABELS[result.overallStatus]}
        </span>

        {/* Chevron */}
        <ChevronDown
          size={16}
          className={`text-text-muted flex-shrink-0 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Expanded content */}
      {expanded && !hasError && (
        <div className="px-5 pb-5 border-t border-border">
          <ElfSegmentTable
            checks={result.segmentChecks}
            hasGnuProperty={result.hasGnuProperty}
            isArm64={result.isArm64}
          />
        </div>
      )}
    </div>
  );
}
