import { Scan } from 'lucide-react';

interface Props {
  onClick: () => void;
  disabled?: boolean;
}

export function AnalyzeButton({ onClick, disabled }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full py-3.5 mt-4 rounded-xl font-semibold text-base flex items-center justify-center gap-2
        transition-all duration-150
        ${disabled
          ? 'bg-blue/40 text-white/60 cursor-not-allowed'
          : 'bg-blue text-white hover:bg-blue/90 hover:-translate-y-px hover:shadow-[0_4px_16px_rgba(88,166,255,0.25)] active:translate-y-0'
        }
      `}
    >
      <Scan size={18} />
      Analyze File
    </button>
  );
}
