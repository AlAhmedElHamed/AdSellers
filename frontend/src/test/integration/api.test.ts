import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { authService } from '../../services/authService';
import { campaignService } from '../../services/campaignService';
import { leadService } from '../../services/leadService';
import { createTestQueryClient, mockApiResponse, mockApiError } from '../utils';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('API Integration Tests', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    mockFetch.mockClear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    queryClient.clear();
  });

  describe('Authentication Service', () => {
    it('should login successfully with valid credentials', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'media_buyer',
        token: 'mock-jwt-token'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ user: mockUser, token: mockUser.token })
      });

      const result = await authService.login('test@example.com', 'password123');

      expect(mockFetch).toHaveBeenCalledWith('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123'
        })
      });

      expect(result).toEqual({
        user: mockUser,
        token: mockUser.token
      });
    });

    it('should handle login failure with invalid credentials', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({ message: 'Invalid credentials' })
      });

      await expect(authService.login('test@example.com', 'wrongpassword'))
        .rejects.toThrow('Invalid credentials');
    });

    it('should register new user successfully', async () => {
      const newUser = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User',
        role: 'media_buyer'
      };

      const mockResponse = {
        id: '2',
        ...newUser,
        token: 'new-user-token'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await authService.register(newUser);

      expect(mockFetch).toHaveBeenCalledWith('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUser)
      });

      expect(result).toEqual(mockResponse);
    });

    it('should handle token refresh', async () => {
      const mockRefreshResponse = {
        token: 'new-access-token',
        refreshToken: 'new-refresh-token'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockRefreshResponse
      });

      const result = await authService.refreshToken('old-refresh-token');

      expect(result).toEqual(mockRefreshResponse);
    });
  });

  describe('Campaign Service', () => {
    beforeEach(() => {
      // Mock authentication token
      localStorage.setItem('auth_token', 'mock-token');
    });

    it('should fetch campaigns list', async () => {
      const mockCampaigns = [
        {
          id: '1',
          name: 'Campaign 1',
          status: 'active',
          budget: 1000,
          spent: 500
        },
        {
          id: '2',
          name: 'Campaign 2',
          status: 'paused',
          budget: 2000,
          spent: 1200
        }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ campaigns: mockCampaigns, total: 2 })
      });

      const result = await campaignService.getCampaigns({ page: 1, limit: 10 });

      expect(mockFetch).toHaveBeenCalledWith('/api/campaigns?page=1&limit=10', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer mock-token',
          'Content-Type': 'application/json',
        }
      });

      expect(result).toEqual({
        campaigns: mockCampaigns,
        total: 2
      });
    });

    it('should create new campaign', async () => {
      const newCampaign = {
        name: 'New Campaign',
        budget: 1500,
        targetAudience: 'adults-25-45',
        adSets: []
      };

      const mockResponse = {
        id: '3',
        ...newCampaign,
        status: 'draft',
        createdAt: new Date().toISOString()
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await campaignService.createCampaign(newCampaign);

      expect(mockFetch).toHaveBeenCalledWith('/api/campaigns', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer mock-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCampaign)
      });

      expect(result).toEqual(mockResponse);
    });

    it('should update campaign status', async () => {
      const campaignId = '1';
      const newStatus = 'paused';

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: campaignId, status: newStatus })
      });

      const result = await campaignService.updateCampaignStatus(campaignId, newStatus);

      expect(mockFetch).toHaveBeenCalledWith(`/api/campaigns/${campaignId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': 'Bearer mock-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus })
      });

      expect(result).toEqual({ id: campaignId, status: newStatus });
    });

    it('should handle campaign deletion', async () => {
      const campaignId = '1';

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: 'Campaign deleted successfully' })
      });

      const result = await campaignService.deleteCampaign(campaignId);

      expect(mockFetch).toHaveBeenCalledWith(`/api/campaigns/${campaignId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer mock-token',
          'Content-Type': 'application/json',
        }
      });

      expect(result).toEqual({ message: 'Campaign deleted successfully' });
    });
  });

  describe('Lead Service', () => {
    beforeEach(() => {
      localStorage.setItem('auth_token', 'mock-token');
    });

    it('should fetch leads with filters', async () => {
      const mockLeads = [
        {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          status: 'new',
          source: 'facebook'
        },
        {
          id: '2',
          name: 'Jane Smith',
          email: 'jane@example.com',
          status: 'contacted',
          source: 'google'
        }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ leads: mockLeads, total: 2 })
      });

      const filters = { status: 'new', source: 'facebook' };
      const result = await leadService.getLeads({ ...filters, page: 1, limit: 10 });

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/leads?status=new&source=facebook&page=1&limit=10',
        {
          method: 'GET',
          headers: {
            'Authorization': 'Bearer mock-token',
            'Content-Type': 'application/json',
          }
        }
      );

      expect(result).toEqual({
        leads: mockLeads,
        total: 2
      });
    });

    it('should update lead status', async () => {
      const leadId = '1';
      const newStatus = 'qualified';
      const notes = 'Lead shows high interest';

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: leadId, status: newStatus, notes })
      });

      const result = await leadService.updateLeadStatus(leadId, newStatus, notes);

      expect(mockFetch).toHaveBeenCalledWith(`/api/leads/${leadId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': 'Bearer mock-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus, notes })
      });

      expect(result).toEqual({ id: leadId, status: newStatus, notes });
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(authService.login('test@example.com', 'password'))
        .rejects.toThrow('Network error');
    });

    it('should handle 500 server errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ message: 'Internal server error' })
      });

      await expect(campaignService.getCampaigns({ page: 1, limit: 10 }))
        .rejects.toThrow('Internal server error');
    });

    it('should handle unauthorized access', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({ message: 'Unauthorized' })
      });

      await expect(campaignService.getCampaigns({ page: 1, limit: 10 }))
        .rejects.toThrow('Unauthorized');
    });
  });

  describe('Data Flow Integration', () => {
    it('should maintain data consistency across services', async () => {
      // Test that creating a campaign and then fetching campaigns returns the new campaign
      const newCampaign = {
        name: 'Integration Test Campaign',
        budget: 1000
      };

      const createdCampaign = {
        id: '123',
        ...newCampaign,
        status: 'draft'
      };

      // Mock campaign creation
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => createdCampaign
      });

      // Mock campaigns list fetch
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ campaigns: [createdCampaign], total: 1 })
      });

      // Create campaign
      const created = await campaignService.createCampaign(newCampaign);
      expect(created).toEqual(createdCampaign);

      // Fetch campaigns
      const { campaigns } = await campaignService.getCampaigns({ page: 1, limit: 10 });
      expect(campaigns).toContain(createdCampaign);
    });
  });
});