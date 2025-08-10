import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../../test/utils';
import LoadingSpinner from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders with default props', () => {
    renderWithProviders(<LoadingSpinner />);
    
    const spinner = screen.getByRole('progressbar');
    expect(spinner).toBeInTheDocument();
  });

  it('renders with custom size', () => {
    renderWithProviders(<LoadingSpinner size={60} />);
    
    const spinner = screen.getByRole('progressbar');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveStyle({ width: '60px', height: '60px' });
  });

  it('renders with custom color', () => {
    renderWithProviders(<LoadingSpinner color="secondary" />);
    
    const spinner = screen.getByRole('progressbar');
    expect(spinner).toBeInTheDocument();
  });

  it('renders with message', () => {
    const message = 'Loading data...';
    renderWithProviders(<LoadingSpinner message={message} />);
    
    expect(screen.getByText(message)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('centers content when centered prop is true', () => {
    renderWithProviders(<LoadingSpinner centered />);
    
    const container = screen.getByRole('progressbar').parentElement;
    expect(container).toHaveClass('flex', 'justify-center', 'items-center');
  });

  it('applies custom className', () => {
    const customClass = 'custom-spinner';
    renderWithProviders(<LoadingSpinner className={customClass} />);
    
    const container = screen.getByRole('progressbar').parentElement;
    expect(container).toHaveClass(customClass);
  });

  it('has proper accessibility attributes', () => {
    renderWithProviders(<LoadingSpinner />);
    
    const spinner = screen.getByRole('progressbar');
    expect(spinner).toHaveAttribute('aria-label', 'Loading');
  });

  it('renders overlay when overlay prop is true', () => {
    renderWithProviders(<LoadingSpinner overlay />);
    
    const container = screen.getByRole('progressbar').parentElement;
    expect(container).toHaveClass('fixed', 'inset-0', 'bg-black', 'bg-opacity-50');
  });
});