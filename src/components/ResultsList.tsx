import type { ElfAnalysisResult } from '../lib/types';
import { ResultCard } from './ResultCard';

interface Props {
  results: ElfAnalysisResult[];
}

export function ResultsList({ results }: Props) {
  // Sort: fails first, then warns, then passes
  const sorted = [...results].sort((a, b) => {
    const order = { fail: 0, warn: 1, pass: 2 };
    return order[a.overallStatus] - order[b.overallStatus];
  });

  return (
    <div className="space-y-3 mb-6">
      {sorted.map((result, idx) => (
        <ResultCard key={result.filePath || result.fileName} result={result} defaultExpanded={idx === 0} />
      ))}
    </div>
  );
}
