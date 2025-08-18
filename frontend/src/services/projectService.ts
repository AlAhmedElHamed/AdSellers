import { api } from './api';

export interface Project {
  id: string;
  name: string;
  description?: string;
  clientName?: string;
  status: 'active' | 'inactive' | 'completed' | 'on_hold';
  createdAt: string;
  updatedAt: string;
  userId: string;
  teamId?: string;
  color?: string;
  tags?: string;
  assignedMediaBuyers?: MediaBuyer[];
  user?: {
    id: string;
    name: string;
    email: string;
  };
  team?: {
    id: string;
    name: string;
  };
  _count?: {
    campaigns: number;
  };
}

export interface MediaBuyer {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface CreateProjectData {
  name: string;
  description?: string;
  clientName?: string;
  status?: 'active' | 'inactive' | 'completed' | 'on_hold';
  color?: string;
  tags?: string[];
  teamId?: string;
  assignedMediaBuyerIds?: string[];
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
  clientName?: string;
  status?: 'active' | 'inactive' | 'completed' | 'on_hold';
  color?: string;
  tags?: string[];
  teamId?: string;
  assignedMediaBuyerIds?: string[];
}

export interface ProjectFilters {
  status?: string;
  search?: string;
  clientName?: string;
}

export interface ProjectsResponse {
  projects: Project[];
  total: number;
  page: number;
  limit: number;
}

export class ProjectService {
  // Get all projects with optional filtering and pagination
  static async getProjects(filters: ProjectFilters = {}, page = 1, limit = 10): Promise<ProjectsResponse> {
    try {
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      if (filters.clientName) params.append('clientName', filters.clientName);
      params.append('page', page.toString());
      params.append('limit', limit.toString());

      const response = await api.get<any>(`/projects?${params.toString()}`);
      console.log('Projects API Response:', response.data);
      
      // Backend returns { success: true, data: { projects, total, page, limit } }
      if (response.data && response.data.data) {
        return response.data.data;
      }
      
      // Fallback if data structure is different
      return {
        projects: [],
        total: 0,
        page: page,
        limit: limit
      };
    } catch (error) {
      console.error('Error fetching projects:', error);
      return {
        projects: [],
        total: 0,
        page: page,
        limit: limit
      };
    }
  }

  // Get project by ID
  static async getProjectById(id: string): Promise<Project> {
    const response = await api.get<any>(`/projects/${id}`);
    return response.data.data;
  }

  // Create new project
  static async createProject(data: CreateProjectData): Promise<Project> {
    const response = await api.post<any>('/projects', data);
    console.log('Create project API response:', response.data);
    
    // Handle different response structures
    if (response.data && response.data.data) {
      return response.data.data;
    } else if (response.data) {
      return response.data;
    } else {
      throw new Error('Invalid response structure from project creation API');
    }
  }

  // Update existing project
  static async updateProject(id: string, data: UpdateProjectData): Promise<Project> {
    const response = await api.put<any>(`/projects/${id}`, data);
    return response.data.data;
  }

  // Delete project
  static async deleteProject(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  }

  // Search projects by name (for autocomplete)
  static async searchProjects(query: string, limit = 10): Promise<Project[]> {
    const response = await api.get<any>(`/projects/search?q=${encodeURIComponent(query)}&limit=${limit}`);
    return response.data.data;
  }

  // Get available media buyers for assignment
  static async getAvailableMediaBuyers(): Promise<MediaBuyer[]> {
    try {
      const response = await api.get<any>('/projects/media-buyers');
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching media buyers:', error);
      return [];
    }
  }

  // Assign media buyers to project
  static async assignMediaBuyers(projectId: string, mediaBuyerIds: string[]): Promise<Project> {
    const response = await api.post<any>(`/projects/${projectId}/assign-media-buyers`, {
      mediaBuyerIds
    });
    return response.data.data;
  }

  // Remove media buyer from project
  static async removeMediaBuyer(projectId: string, mediaBuyerId: string): Promise<Project> {
    const response = await api.delete<any>(`/projects/${projectId}/media-buyers/${mediaBuyerId}`);
    return response.data.data;
  }

  // Get project statistics
  static async getProjectStats(): Promise<{
    total: number;
    active: number;
    completed: number;
    onHold: number;
    totalBudget: number;
  }> {
    try {
      const response = await api.get<any>('/projects/stats');
      console.log('Project Stats API Response:', response.data);
      
      if (response.data && response.data.data) {
        return response.data.data;
      }
      
      // Fallback if data structure is different
      return {
        total: 0,
        active: 0,
        completed: 0,
        onHold: 0,
        totalBudget: 0
      };
    } catch (error) {
      console.error('Error fetching project stats:', error);
      return {
        total: 0,
        active: 0,
        completed: 0,
        onHold: 0,
        totalBudget: 0
      };
    }
  }
}