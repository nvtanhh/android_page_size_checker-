import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroHeader } from './components/HeroHeader';
import { StepTracker } from './components/StepTracker';
import { DropZone } from './components/DropZone';
import { FileRow } from './components/FileRow';
import { AnalyzeButton } from './components/AnalyzeButton';
import { ProgressPanel } from './components/ProgressPanel';
import { SummaryStrip } from './components/SummaryStrip';
import { OverallBadge } from './components/OverallBadge';
import { ResultsList } from './components/ResultsList';
import { Recommendations } from './components/Recommendations';
import { ErrorCard } from './components/ErrorCard';
import { ResetButton } from './components/ResetButton';
import { Footer } from './components/Footer';
import { useAnalysis } from './hooks/use-analysis';

type AppPhase = 'upload' | 'analyzing' | 'results' | 'error';

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const { state, analyze, reset } = useAnalysis();

  function handleFileSelect(file: File) {
    setSelectedFile(file);
  }

  function handleRemoveFile() {
    setSelectedFile(null);
  }

  async function handleAnalyze() {
    if (!selectedFile) return;
    setPhase('analyzing');
    try {
      await analyze(selectedFile);
      setPhase('results');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unknown error');
      setPhase('error');
    }
  }

  function handleRetry() {
    setErrorMessage('');
    setPhase('upload');
  }

  function handleReset() {
    setSelectedFile(null);
    setErrorMessage('');
    reset();
    setPhase('upload');
  }

  // Determine current step
  const currentStep = phase === 'upload' ? 1 : phase === 'analyzing' ? 2 : 3;
  const hasFails = state.results.some((r) => r.overallStatus === 'fail');

  return (
    <div className="min-h-screen bg-base text-text-primary font-sans">
      <Navbar />

      <main className="max-w-[860px] mx-auto px-6 pb-16">
        <HeroHeader />
        <StepTracker currentStep={currentStep as 1 | 2 | 3} />

        {/* ── Upload phase ── */}
        {phase === 'upload' && (
          <>
            <DropZone onFileSelect={handleFileSelect} disabled={phase !== 'upload'} />
            {selectedFile && (
              <FileRow file={selectedFile} onRemove={handleRemoveFile} />
            )}
            <AnalyzeButton onClick={handleAnalyze} disabled={!selectedFile} />
          </>
        )}

        {/* ── Analyzing phase ── */}
        {phase === 'analyzing' && (
          <ProgressPanel
            currentFile={state.currentFile}
            progress={state.progress}
          />
        )}

        {/* ── Results phase ── */}
        {phase === 'results' && (
          <>
            <SummaryStrip results={state.results} />
            <OverallBadge results={state.results} />
            <ResultsList results={state.results} />
            <Recommendations hasFails={hasFails} />
            <ResetButton onReset={handleReset} />
          </>
        )}

        {/* ── Error phase ── */}
        {phase === 'error' && (
          <>
            <ErrorCard message={errorMessage} onRetry={handleRetry} />
            {selectedFile && (
              <FileRow file={selectedFile} onRemove={handleRemoveFile} />
            )}
            <AnalyzeButton onClick={handleAnalyze} disabled={!selectedFile} />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
