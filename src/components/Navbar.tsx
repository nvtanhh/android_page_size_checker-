import { Github, BookOpen } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 h-14 flex items-center border-b border-border bg-base/85 backdrop-blur-sm px-0">
      <div className="max-w-[860px] w-full mx-auto px-6 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue to-purple flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 2L3 5v4c0 2.6 1.7 5 5 6 3.3-.93 5-3.37 5-6V5L8 2z" fill="white" fillOpacity="0.9"/>
              <path d="M7 8.5l-1-1-0.5 0.5L7 9.5l3.5-3.5-1-1L7 8.5z" fill="#3fb950"/>
            </svg>
          </div>
          <span className="font-semibold text-sm text-text-primary tracking-tight">
            Page<span className="text-blue">Check</span>
          </span>
        </div>

        {/* Nav links */}
        <div className="flex items-center gap-1.5">
          <a
            href="#"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-text-secondary text-sm font-medium hover:bg-hover hover:text-text-primary transition-colors duration-150"
          >
            <BookOpen size={15} />
            Docs
          </a>
          <a
            href="https://github.com/LEAFECODES/Check-16kb-page-size-for-filetypes"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-text-secondary text-sm font-medium hover:bg-hover hover:text-text-primary transition-colors duration-150"
          >
            <Github size={15} />
            GitHub
          </a>
        </div>
      </div>
    </nav>
  );
}
