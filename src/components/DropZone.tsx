import { useRef, useState, DragEvent } from 'react';
import { UploadCloud, FolderOpen } from 'lucide-react';
import { ACCEPT_EXTENSIONS } from '../lib/constants';

interface Props {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export function DropZone({ onFileSelect, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFile(file: File) {
    if (disabled) return;
    onFileSelect(file);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!disabled) setDragOver(true);
  }

  function handleDragLeave() {
    setDragOver(false);
  }

  function handleClick() {
    if (!disabled) inputRef.current?.click();
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // Reset so same file can be selected again
    e.target.value = '';
  }

  return (
    <div
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`
        border-2 border-dashed rounded-xl p-14 text-center cursor-pointer transition-all duration-250
        ${dragOver
          ? 'border-blue bg-blue/10 shadow-[0_0_0_4px_rgba(88,166,255,0.15)]'
          : 'border-border bg-surface hover:border-blue hover:bg-blue/5'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
      `}
    >
      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_EXTENSIONS.join(',')}
        onChange={handleInputChange}
        className="hidden"
        tabIndex={-1}
      />

      {/* Icon */}
      <div className={`w-14 h-14 rounded-xl mx-auto mb-5 flex items-center justify-center transition-transform duration-250 ${dragOver ? '-translate-y-1' : ''}`}
        style={{
          background: 'linear-gradient(135deg, rgba(88,166,255,0.15), rgba(167,139,250,0.1))',
          border: '1px solid rgba(88,166,255,0.2)',
        }}
      >
        <UploadCloud size={28} className="text-blue" />
      </div>

      {/* Text */}
      <p className="font-semibold text-text-primary text-base mb-1.5">
        Drop your file here
      </p>
      <p className="text-text-secondary text-sm mb-5">
        or click to browse from your device
      </p>

      {/* Format tags */}
      <div className="flex items-center justify-center gap-2 flex-wrap mb-5">
        {['.apk', '.aab', '.aar', '.so'].map((ext) => (
          <span
            key={ext}
            className="px-2.5 py-1 rounded-md font-mono text-xs font-medium border border-border bg-base text-text-secondary"
          >
            {ext}
          </span>
        ))}
      </div>

      {/* Browse button */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); handleClick(); }}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-elevated border border-border rounded-lg text-sm font-medium text-text-primary hover:border-blue hover:bg-blue/5 transition-all duration-150"
      >
        <FolderOpen size={15} />
        Browse Files
      </button>
    </div>
  );
}
