import type { SegmentCheck } from '../lib/types';

interface Props {
  checks: SegmentCheck[];
  hasGnuProperty: boolean;
  isArm64: boolean;
}

export function ElfSegmentTable({ checks, hasGnuProperty, isArm64 }: Props) {
  if (!isArm64) {
    return (
      <p className="text-xs text-text-muted italic py-2">
        Not an ARM64 binary — segment alignment not checked.
      </p>
    );
  }

  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-text-muted font-medium mb-3 pt-2">
        PT_LOAD Segments
      </p>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse font-mono text-xs">
          <thead>
            <tr className="bg-elevated">
              <th className="py-2.5 px-3 text-left text-text-secondary font-medium uppercase tracking-wide">#</th>
              <th className="py-2.5 px-3 text-left text-text-secondary font-medium uppercase tracking-wide">p_vaddr</th>
              <th className="py-2.5 px-3 text-left text-text-secondary font-medium uppercase tracking-wide">p_offset</th>
              <th className="py-2.5 px-3 text-left text-text-secondary font-medium uppercase tracking-wide">p_align</th>
              <th className="py-2.5 px-3 text-left text-text-secondary font-medium uppercase tracking-wide">Status</th>
            </tr>
          </thead>
          <tbody>
            {checks.map((check) => {
              const allPass = check.p_alignOk && check.vaddrAligned && check.offsetAligned && check.congruent;
              return (
                <tr key={check.segmentIndex} className="border-t border-border last:border-b-0 hover:bg-elevated transition-colors">
                  <td className="py-2.5 px-3 text-text-secondary">{check.segmentIndex}</td>
                  <td className="py-2.5 px-3 text-text-primary">{check.p_vaddr}</td>
                  <td className="py-2.5 px-3 text-text-primary">{check.p_offset}</td>
                  <td className="py-2.5 px-3 text-text-primary">{check.p_align}</td>
                  <td className="py-2.5 px-3">
                    {allPass ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-pass bg-pass-bg border border-pass/30 text-[11px] font-semibold">
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 5l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        OK
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-fail bg-fail-bg border border-fail/30 text-[11px] font-semibold">
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 2l6 6M8 2l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                        FAIL
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* GNU Property note */}
      <div className="flex items-start gap-2 mt-3">
        <div className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center ${hasGnuProperty ? 'bg-pass/20' : 'bg-warn/20'}`}>
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none" className={hasGnuProperty ? 'text-pass' : 'text-warn'}>
            <circle cx="4" cy="4" r="3" stroke="currentColor" strokeWidth="1.2"/>
            <circle cx="4" cy="4" r="1.5" fill="currentColor"/>
          </svg>
        </div>
        <p className={`text-xs ${hasGnuProperty ? 'text-text-secondary' : 'text-warn'}`}>
          {hasGnuProperty
            ? '.note.gnu.property found — ARM64 BTI/PAC aware, built with NDK r27+'
            : '.note.gnu.property not found — consider rebuilding with NDK r27+'}
        </p>
      </div>
    </div>
  );
}
