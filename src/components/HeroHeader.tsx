import { Zap, Lock } from 'lucide-react';

export function HeroHeader() {
  return (
    <div className="text-center pt-12 pb-10">
      {/* Badge */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue/10 border border-blue/25 text-blue text-xs font-medium mb-5">
        <Zap size={12} />
        Android 15+ Ready
      </div>

      {/* Title */}
      <h1 className="text-3xl font-bold text-text-primary tracking-tight leading-tight mb-3">
        Android 16KB Page Size<br />
        <span className="bg-gradient-to-r from-blue to-purple bg-clip-text text-transparent">
          Compatibility Checker
        </span>
      </h1>

      {/* Subtitle */}
      <p className="text-text-secondary text-[15px] leading-relaxed max-w-lg mx-auto mb-3">
        Validate your APK, AAB, AAR, and .so files for 16 KB page alignment — required for smooth operation on Android 15+ devices.
      </p>

      {/* Privacy notice */}
      <p className="inline-flex items-center gap-1.5 text-text-muted text-xs">
        <Lock size={12} className="text-pass" />
        Files never leave your browser — 100% client-side analysis
      </p>
    </div>
  );
}
