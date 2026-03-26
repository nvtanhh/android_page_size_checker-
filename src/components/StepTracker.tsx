type Step = 1 | 2 | 3;

interface Props {
  currentStep: Step;
}

const STEPS: { num: Step; label: string }[] = [
  { num: 1, label: 'Upload' },
  { num: 2, label: 'Analyze' },
  { num: 3, label: 'Results' },
];

export function StepTracker({ currentStep }: Props) {
  return (
    <div className="flex items-center justify-center mb-10 gap-0">
      {STEPS.map((step, idx) => {
        const isDone = step.num < currentStep;
        const isActive = step.num === currentStep;
        const isInactive = step.num > currentStep;

        return (
          <div key={step.num} className="flex items-center gap-2">
            {/* Circle */}
            <div className="flex items-center gap-2">
              <div
                className={`
                  w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-semibold transition-all duration-250
                  ${isDone ? 'border-pass bg-pass-bg text-pass' : ''}
                  ${isActive ? 'border-blue bg-blue/15 text-blue' : ''}
                  ${isInactive ? 'border-border text-text-muted' : ''}
                `}
              >
                {isDone ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  step.num
                )}
              </div>
              <span
                className={`
                  text-xs font-medium transition-colors duration-250
                  ${isDone ? 'text-pass' : ''}
                  ${isActive ? 'text-blue' : ''}
                  ${isInactive ? 'text-text-muted' : ''}
                `}
              >
                {step.label}
              </span>
            </div>

            {/* Connector */}
            {idx < STEPS.length - 1 && (
              <div
                className={`w-12 h-0.5 rounded-full mx-3 transition-colors duration-250 ${
                  step.num < currentStep ? 'bg-pass' : 'bg-border'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
