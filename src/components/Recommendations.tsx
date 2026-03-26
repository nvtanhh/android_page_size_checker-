import { Lightbulb } from 'lucide-react';
import { RECOMMENDATIONS } from '../lib/constants';

interface Props {
  hasFails: boolean;
}

export function Recommendations({ hasFails }: Props) {
  if (!hasFails) return null;

  return (
    <div className="border border-warn/40 rounded-xl bg-warn-bg p-5 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb size={16} className="text-warn" />
        <h3 className="font-semibold text-warn text-sm">Recommended Fixes</h3>
      </div>

      <ul className="space-y-3">
        {RECOMMENDATIONS.map((rec, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-warn flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-text-primary">{rec.title}</p>
              <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">{rec.body}</p>
              {rec.code && (
                <pre className="mt-2 text-xs font-mono bg-base border border-border rounded-lg px-3 py-2 text-blue overflow-x-auto">
                  {rec.code}
                </pre>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
