import { CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import type { ElfAnalysisResult } from '../lib/types';

interface Props {
  results: ElfAnalysisResult[];
}

export function OverallBadge({ results }: Props) {
  const failed = results.filter((r) => r.overallStatus === 'fail').length;
  const warnings = results.filter((r) => r.overallStatus === 'warn').length;

  let status: 'pass' | 'fail' | 'warn' = 'pass';
  let label = `${results.length} library — all 16 KB aligned`;
  let Icon = CheckCircle2;
  let cls = 'bg-pass-bg border-pass text-pass';

  if (failed > 0) {
    status = 'fail';
    label = `${failed} library incompatible with 16KB page devices`;
    Icon = AlertTriangle;
    cls = 'bg-fail-bg border-fail text-fail';
  } else if (warnings > 0) {
    status = 'warn';
    label = `${warnings} library — review recommended`;
    Icon = AlertCircle;
    cls = 'bg-warn-bg border-warn text-warn';
  }

  return (
    <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm border mb-6 ${cls}`}>
      <Icon size={18} />
      {label}
    </div>
  );
}
