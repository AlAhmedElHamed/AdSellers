import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../../../test/utils';
import StatsCard from '../StatsCard';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

describe('StatsCard', () => {
  const defaultProps = {
    title: 'Total Revenue',
    value: '$12,345',
    icon: DollarSign,
  };

  it('renders with required props', () => {
    renderWithProviders(<StatsCard {...defaultProps} />);
    
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(screen.getByText('$12,345')).toBeInTheDocument();
  });

  it('renders icon when provided', () => {
    renderWithProviders(<StatsCard {...defaultProps} />);
    
    // Icon should be rendered (DollarSign icon)
    const iconElement = screen.getByTestId('stats-card-icon');
    expect(iconElement).toBeInTheDocument();
  });

  it('renders change indicator when change prop is provided', () => {
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        change={12.5}
        changeType="increase"
      />
    );
    
    expect(screen.getByText('+12.5%')).toBeInTheDocument();
    expect(screen.getByText('vs last period')).toBeInTheDocument();
  });

  it('renders negative change correctly', () => {
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        change={-8.3}
        changeType="decrease"
      />
    );
    
    expect(screen.getByText('-8.3%')).toBeInTheDocument();
  });

  it('applies correct styling for positive change', () => {
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        change={12.5}
        changeType="increase"
      />
    );
    
    const changeElement = screen.getByText('+12.5%');
    expect(changeElement).toHaveClass('text-green-600');
  });

  it('applies correct styling for negative change', () => {
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        change={-8.3}
        changeType="decrease"
      />
    );
    
    const changeElement = screen.getByText('-8.3%');
    expect(changeElement).toHaveClass('text-red-600');
  });

  it('renders description when provided', () => {
    const description = 'Total revenue for this month';
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        description={description}
      />
    );
    
    expect(screen.getByText(description)).toBeInTheDocument();
  });

  it('handles click events when onClick is provided', () => {
    const handleClick = vi.fn();
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        onClick={handleClick}
      />
    );
    
    const card = screen.getByRole('button');
    fireEvent.click(card);
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies hover styles when clickable', () => {
    const handleClick = vi.fn();
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        onClick={handleClick}
      />
    );
    
    const card = screen.getByRole('button');
    expect(card).toHaveClass('cursor-pointer', 'hover:shadow-md');
  });

  it('does not render as button when onClick is not provided', () => {
    renderWithProviders(<StatsCard {...defaultProps} />);
    
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders loading state', () => {
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        loading={true}
      />
    );
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders error state', () => {
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        error="Failed to load data"
      />
    );
    
    expect(screen.getByText('Failed to load data')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const customClass = 'custom-stats-card';
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        className={customClass}
      />
    );
    
    const card = screen.getByTestId('stats-card');
    expect(card).toHaveClass(customClass);
  });

  it('formats large numbers correctly', () => {
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        value="1,234,567"
      />
    );
    
    expect(screen.getByText('1,234,567')).toBeInTheDocument();
  });

  it('handles zero change correctly', () => {
    renderWithProviders(
      <StatsCard 
        {...defaultProps} 
        change={0}
        changeType="neutral"
      />
    );
    
    expect(screen.getByText('0%')).toBeInTheDocument();
  });
});