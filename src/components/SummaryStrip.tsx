import type { ElfAnalysisResult } from '../lib/types';

interface Props {
  results: ElfAnalysisResult[];
}

export function SummaryStrip({ results }: Props) {
  const total = results.length;
  const passed = results.filter((r) => r.overallStatus === 'pass').length;
  const failed = results.filter((r) => r.overallStatus === 'fail').length;
  const warnings = results.filter((r) => r.overallStatus === 'warn').length;

  const cards = [
    { label: 'Total .so', value: total, cls: 'text-text-primary', sub: 'arm64-v8a files' },
    { label: 'Passed', value: passed, cls: 'text-pass', sub: '16 KB aligned' },
    { label: 'Failed', value: failed, cls: 'text-fail', sub: 'needs fix' },
    { label: 'Warnings', value: warnings, cls: 'text-warn', sub: 'review needed' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-elevated border border-border rounded-xl p-4 hover:border-blue/30 transition-colors duration-150"
        >
          <p className="text-[11px] uppercase tracking-wide text-text-muted font-medium mb-1">
            {card.label}
          </p>
          <p className={`text-3xl font-bold font-mono ${card.cls}`}>{card.value}</p>
          <p className="text-xs text-text-muted mt-1">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
