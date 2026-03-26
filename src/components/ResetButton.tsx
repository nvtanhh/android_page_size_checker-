import { RotateCcw } from 'lucide-react';

interface Props {
  onReset: () => void;
}

export function ResetButton({ onReset }: Props) {
  return (
    <div className="flex justify-center mt-4 mb-8">
      <button
        onClick={onReset}
        className="inline-flex items-center gap-2 px-5 py-2.5 border border-border rounded-xl text-sm font-medium text-text-secondary hover:border-blue hover:text-blue transition-all duration-150"
      >
        <RotateCcw size={14} />
        Check Another File
      </button>
    </div>
  );
}
