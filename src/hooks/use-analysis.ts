import { useState, useCallback } from 'react';
import { checkFile } from '../lib/checker';
import type { AnalysisState } from '../lib/types';

const initialState: AnalysisState = {
  status: 'idle',
  currentFile: '',
  progress: 0,
  results: [],
};

export function useAnalysis() {
  const [state, setState] = useState<AnalysisState>(initialState);

  const analyze = useCallback(async (file: File) => {
    setState({ ...initialState, status: 'extracting', currentFile: file.name });

    try {
      const results = await checkFile(file, (currentFile, progress) => {
        setState((prev) => ({
          ...prev,
          status: progress < 40 ? 'extracting' : 'parsing',
          currentFile,
          progress,
        }));
      });

      setState({
        status: 'done',
        currentFile: '',
        progress: 100,
        results,
      });
    } catch (err) {
      setState({
        ...initialState,
        status: 'error',
        errorMessage: err instanceof Error ? err.message : 'Unknown error occurred',
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  return { state, analyze, reset };
}
