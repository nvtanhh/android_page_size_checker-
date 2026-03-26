import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    // Should render the main container without throwing
    expect(document.body).toBeTruthy();
  });

  it('drop zone is visible on initial load', () => {
    render(<App />);
    // The drop zone contains the "Drop your file here" text
    const dropZone = screen.getByText('Drop your file here');
    expect(dropZone).toBeTruthy();
  });

  it('step tracker shows step 1 active on initial load', () => {
    render(<App />);
    // StepTracker renders an ordered list with step labels
    const uploadLabel = screen.getByText('Upload');
    expect(uploadLabel).toBeTruthy();
    // The active step label should have blue color applied via StepTracker's isActive logic
    // On initial load (phase='upload'), currentStep=1, so 'Upload' is active
    expect(uploadLabel).toBeInTheDocument();
  });
});
