import { Github } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border py-6 mt-12">
      <div className="max-w-[860px] mx-auto px-6 flex items-center justify-center gap-1.5 text-text-muted text-xs">
        <span>Android 16KB Page Checker</span>
        <span>·</span>
        <a
          href="https://github.com/LEAFECODES/Check-16kb-page-size-for-filetypes"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-text-secondary transition-colors"
        >
          <Github size={12} />
          Open Source
        </a>
        <span>·</span>
        <span>Files processed 100% client-side</span>
      </div>
    </footer>
  );
}
