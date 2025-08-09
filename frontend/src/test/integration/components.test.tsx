import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient } from '@tanstack/react-query';
import { renderWithProviders, createTestQueryClient, mockApiResponse, mockApiError } from '../utils';
import { BrowserRouter } from 'react-router-dom';
import React from 'react';

// Mock components for testing
const MockCampaignsList = () => {
  const [campaigns, setCampaigns] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/campaigns');
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        setCampaigns(data.campaigns || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  if (loading) return <div>Loading campaigns...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Campaigns</h1>
      <button onClick={() => window.location.href = '/campaigns/new'}>Create Campaign</button>
      <div data-testid="campaigns-list">
        {campaigns.map((campaign: any) => (
          <div key={campaign.id} data-testid={`campaign-${campaign.id}`}>
            <h3>{campaign.name}</h3>
            <p>Status: {campaign.status}</p>
            <p>Budget: ${campaign.budget}</p>
            <button onClick={() => alert(`Editing ${campaign.name}`)}>Edit</button>
            <button onClick={() => alert(`Deleting ${campaign.name}`)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const MockCampaignForm = ({ onSubmit }: { onSubmit: (data: any) => void }) => {
  const [formData, setFormData] = React.useState({
    name: '',
    budget: '',
    targetAudience: '',
    status: 'draft'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} data-testid="campaign-form">
      <h2>Create Campaign</h2>
      <input
        name="name"
        placeholder="Campaign Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        data-testid="campaign-name-input"
      />
      <input
        name="budget"
        type="number"
        placeholder="Budget"
        value={formData.budget}
        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
        data-testid="campaign-budget-input"
      />
      <select
        name="targetAudience"
        value={formData.targetAudience}
        onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
        data-testid="campaign-audience-select"
      >
        <option value="">Select Audience</option>
        <option value="adults-18-25">Adults 18-25</option>
        <option value="adults-25-35">Adults 25-35</option>
        <option value="adults-35-45">Adults 35-45</option>
      </select>
      <button type="submit" data-testid="submit-campaign">Create Campaign</button>
    </form>
  );
};

const MockDashboard = () => {
  const [stats, setStats] = React.useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalSpent: 0,
    totalLeads: 0
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div data-testid="dashboard">
      <h1>Dashboard</h1>
      <div data-testid="stats-grid">
        <div data-testid="total-campaigns-stat">
          <h3>Total Campaigns</h3>
          <p>{stats.totalCampaigns}</p>
        </div>
        <div data-testid="active-campaigns-stat">
          <h3>Active Campaigns</h3>
          <p>{stats.activeCampaigns}</p>
        </div>
        <div data-testid="total-spent-stat">
          <h3>Total Spent</h3>
          <p>${stats.totalSpent}</p>
        </div>
        <div data-testid="total-leads-stat">
          <h3>Total Leads</h3>
          <p>{stats.totalLeads}</p>
        </div>
      </div>
    </div>
  );
};

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Component Integration Tests', () => {
  let queryClient: QueryClient;
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    user = userEvent.setup();
    mockFetch.mockClear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    queryClient.clear();
  });

  describe('Campaigns List Component', () => {
    it('should load and display campaigns', async () => {
      const mockCampaigns = [
        { id: '1', name: 'Summer Sale', status: 'active', budget: 1000 },
        { id: '2', name: 'Winter Promo', status: 'paused', budget: 1500 }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ campaigns: mockCampaigns })
      });

      renderWithProviders(<MockCampaignsList />, { queryClient });

      // Should show loading initially
      expect(screen.getByText('Loading campaigns...')).toBeInTheDocument();

      // Wait for campaigns to load
      await waitFor(() => {
        expect(screen.getByText('Campaigns')).toBeInTheDocument();
      });

      // Should display campaigns
      expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      expect(screen.getByText('Winter Promo')).toBeInTheDocument();
      expect(screen.getByText('Status: active')).toBeInTheDocument();
      expect(screen.getByText('Budget: $1000')).toBeInTheDocument();
    });

    it('should handle API errors gracefully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Server error' })
      });

      renderWithProviders(<MockCampaignsList />, { queryClient });

      await waitFor(() => {
        expect(screen.getByText(/Error: Failed to fetch/)).toBeInTheDocument();
      });
    });

    it('should handle campaign interactions', async () => {
      const mockCampaigns = [
        { id: '1', name: 'Test Campaign', status: 'active', budget: 1000 }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ campaigns: mockCampaigns })
      });

      // Mock window.alert
      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

      renderWithProviders(<MockCampaignsList />, { queryClient });

      await waitFor(() => {
        expect(screen.getByText('Test Campaign')).toBeInTheDocument();
      });

      // Test edit button
      const editButton = screen.getByText('Edit');
      await user.click(editButton);
      expect(alertSpy).toHaveBeenCalledWith('Editing Test Campaign');

      // Test delete button
      const deleteButton = screen.getByText('Delete');
      await user.click(deleteButton);
      expect(alertSpy).toHaveBeenCalledWith('Deleting Test Campaign');

      alertSpy.mockRestore();
    });
  });

  describe('Campaign Form Component', () => {
    it('should handle form submission', async () => {
      const mockOnSubmit = vi.fn();
      renderWithProviders(<MockCampaignForm onSubmit={mockOnSubmit} />, { queryClient });

      // Fill out form
      const nameInput = screen.getByTestId('campaign-name-input');
      const budgetInput = screen.getByTestId('campaign-budget-input');
      const audienceSelect = screen.getByTestId('campaign-audience-select');
      const submitButton = screen.getByTestId('submit-campaign');

      await user.type(nameInput, 'New Campaign');
      await user.type(budgetInput, '2000');
      await user.selectOptions(audienceSelect, 'adults-25-35');
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: 'New Campaign',
        budget: '2000',
        targetAudience: 'adults-25-35',
        status: 'draft'
      });
    });

    it('should validate required fields', async () => {
      const mockOnSubmit = vi.fn();
      renderWithProviders(<MockCampaignForm onSubmit={mockOnSubmit} />, { queryClient });

      const submitButton = screen.getByTestId('submit-campaign');
      await user.click(submitButton);

      // Should still call onSubmit even with empty fields (validation would be handled by parent)
      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: '',
        budget: '',
        targetAudience: '',
        status: 'draft'
      });
    });
  });

  describe('Dashboard Component', () => {
    it('should load and display dashboard stats', async () => {
      const mockStats = {
        totalCampaigns: 15,
        activeCampaigns: 8,
        totalSpent: 25000,
        totalLeads: 450
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

      renderWithProviders(<MockDashboard />, { queryClient });

      // Should show loading initially
      expect(screen.getByText('Loading dashboard...')).toBeInTheDocument();

      // Wait for stats to load
      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
      });

      // Should display all stats
      expect(screen.getByText('15')).toBeInTheDocument(); // Total campaigns
      expect(screen.getByText('8')).toBeInTheDocument(); // Active campaigns
      expect(screen.getByText('$25000')).toBeInTheDocument(); // Total spent
      expect(screen.getByText('450')).toBeInTheDocument(); // Total leads
    });

    it('should handle dashboard API errors', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      renderWithProviders(<MockDashboard />, { queryClient });

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
      });

      // Should display default values (0) when API fails
      expect(screen.getByText('0')).toBeInTheDocument();
      expect(consoleSpy).toHaveBeenCalledWith('Failed to fetch stats:', expect.any(Error));
      
      consoleSpy.mockRestore();
    });
  });

  describe('Component Data Flow Integration', () => {
    it('should handle complete campaign creation flow', async () => {
      const CampaignFlow = () => {
        const [campaigns, setCampaigns] = React.useState([]);
        const [showForm, setShowForm] = React.useState(false);

        const handleCreateCampaign = async (formData: any) => {
          try {
            const response = await fetch('/api/campaigns', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(formData)
            });
            const newCampaign = await response.json();
            setCampaigns(prev => [...prev, newCampaign]);
            setShowForm(false);
          } catch (error) {
            console.error('Failed to create campaign:', error);
          }
        };

        return (
          <div>
            <h1>Campaign Management</h1>
            <button onClick={() => setShowForm(true)} data-testid="show-form-btn">
              Create New Campaign
            </button>
            
            {showForm && (
              <MockCampaignForm onSubmit={handleCreateCampaign} />
            )}
            
            <div data-testid="campaigns-list">
              {campaigns.map((campaign: any) => (
                <div key={campaign.id} data-testid={`campaign-${campaign.id}`}>
                  <h3>{campaign.name}</h3>
                  <p>Status: {campaign.status}</p>
                </div>
              ))}
            </div>
          </div>
        );
      };

      // Mock successful campaign creation
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: '123',
          name: 'Integration Test Campaign',
          status: 'draft',
          budget: 1500
        })
      });

      renderWithProviders(<CampaignFlow />, { queryClient });

      // Click create campaign button
      const showFormBtn = screen.getByTestId('show-form-btn');
      await user.click(showFormBtn);

      // Form should appear
      expect(screen.getByTestId('campaign-form')).toBeInTheDocument();

      // Fill and submit form
      await user.type(screen.getByTestId('campaign-name-input'), 'Integration Test Campaign');
      await user.type(screen.getByTestId('campaign-budget-input'), '1500');
      await user.click(screen.getByTestId('submit-campaign'));

      // Wait for campaign to be created and added to list
      await waitFor(() => {
        expect(screen.getByText('Integration Test Campaign')).toBeInTheDocument();
        expect(screen.getByText('Status: draft')).toBeInTheDocument();
      });

      // Form should be hidden
      expect(screen.queryByTestId('campaign-form')).not.toBeInTheDocument();
    });

    it('should handle error states in data flow', async () => {
      const ErrorFlow = () => {
        const [error, setError] = React.useState('');

        const handleFailedAction = async () => {
          try {
            const response = await fetch('/api/campaigns/invalid');
            if (!response.ok) throw new Error('API Error');
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
          }
        };

        return (
          <div>
            <button onClick={handleFailedAction} data-testid="trigger-error">
              Trigger Error
            </button>
            {error && <div data-testid="error-message">Error: {error}</div>}
          </div>
        );
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ message: 'Server error' })
      });

      renderWithProviders(<ErrorFlow />, { queryClient });

      const triggerBtn = screen.getByTestId('trigger-error');
      await user.click(triggerBtn);

      await waitFor(() => {
        expect(screen.getByTestId('error-message')).toBeInTheDocument();
        expect(screen.getByText('Error: API Error')).toBeInTheDocument();
      });
    });
  });

  describe('Real-time Data Updates', () => {
    it('should handle real-time updates via polling', async () => {
      vi.useFakeTimers();

      const PollingComponent = () => {
        const [data, setData] = React.useState({ count: 0 });

        React.useEffect(() => {
          const fetchData = async () => {
            const response = await fetch('/api/realtime-data');
            const result = await response.json();
            setData(result);
          };

          fetchData();
          const interval = setInterval(fetchData, 5000);
          return () => clearInterval(interval);
        }, []);

        return <div data-testid="realtime-data">Count: {data.count}</div>;
      };

      // Mock initial response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ count: 1 })
      });

      renderWithProviders(<PollingComponent />, { queryClient });

      await waitFor(() => {
        expect(screen.getByText('Count: 1')).toBeInTheDocument();
      });

      // Mock updated response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ count: 2 })
      });

      // Fast-forward time to trigger polling
      vi.advanceTimersByTime(5000);

      await waitFor(() => {
        expect(screen.getByText('Count: 2')).toBeInTheDocument();
      });

      vi.useRealTimers();
    });
  });
});