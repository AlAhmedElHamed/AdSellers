import { PrismaClient, Lead, LeadForm } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

interface LeadCreateInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status?: string;
  source?: string;
  notes?: string;
  campaignId?: string;
  userId: string;
  teamId?: string;
}

interface LeadUpdateInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  status?: string;
  source?: string;
  notes?: string;
  score?: number;
  grade?: string;
  teamId?: string;
}

interface LeadFilters {
  userId?: string;
  teamId?: string;
  campaignId?: string;
  status?: string;
  source?: string;
  minScore?: number;
  maxScore?: number;
  grade?: string;
  startDate?: Date;
  endDate?: Date;
}

interface LeadFormCreateInput {
  name: string;
  description?: string;
  fields: string; // JSON string of form fields
  settings?: string; // JSON string of form settings
  status?: string;
  userId: string;
  teamId?: string;
  campaignId?: string;
}

export class LeadService {
  /**
   * Get all leads with optional filtering
   */
  async getAllLeads(filters: LeadFilters, page = 1, limit = 10): Promise<{ leads: Lead[]; total: number; page: number; limit: number }> {
    const skip = (page - 1) * limit;
    
    const where: any = {};
    
    if (filters.userId) where.userId = filters.userId;
    if (filters.teamId) where.teamId = filters.teamId;
    if (filters.campaignId) where.campaignId = filters.campaignId;
    if (filters.status) where.status = filters.status;
    if (filters.source) where.source = filters.source;
    if (filters.grade) where.grade = filters.grade;
    
    // Score range filtering
    if (filters.minScore !== undefined || filters.maxScore !== undefined) {
      where.score = {};
      if (filters.minScore !== undefined) where.score.gte = filters.minScore;
      if (filters.maxScore !== undefined) where.score.lte = filters.maxScore;
    }
    
    // Date range filtering
    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = filters.startDate;
      if (filters.endDate) where.createdAt.lte = filters.endDate;
    }
    
    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true
            }
          },
          team: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          },
          campaign: {
            select: {
              id: true,
              name: true,
              platform: true
            }
          }
        }
      }),
      prisma.lead.count({ where })
    ]);
    
    return {
      leads,
      total,
      page,
      limit
    };
  }
  
  /**
   * Get lead by ID
   */
  async getLeadById(id: string, userId: string): Promise<Lead> {
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        team: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        campaign: {
          select: {
            id: true,
            name: true,
            platform: true
          }
        },
        activities: {
          orderBy: {
            createdAt: 'desc'
          },
          take: 10
        },
        assignments: {
          include: {
            assignedTo: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true
              }
            }
          }
        }
      }
    });
    
    if (!lead) {
      throw new AppError('Lead not found', 404);
    }
    
    // Check if user has access to this lead
    if (lead.userId !== userId && (!lead.teamId || lead.teamId !== lead.team?.id)) {
      throw new AppError('You do not have permission to access this lead', 403);
    }
    
    return lead;
  }
  
  /**
   * Create a new lead
   */
  async createLead(data: LeadCreateInput): Promise<Lead> {
    return prisma.lead.create({
      data: {
        ...data,
        score: 0, // Default score for new leads
        grade: 'N/A' // Default grade for new leads
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        team: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        campaign: {
          select: {
            id: true,
            name: true,
            platform: true
          }
        }
      }
    });
  }
  
  /**
   * Update an existing lead
   */
  async updateLead(id: string, userId: string, data: LeadUpdateInput): Promise<Lead> {
    // Check if lead exists and user has permission
    const existingLead = await prisma.lead.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true
          }
        },
        team: {
          select: {
            id: true
          }
        }
      }
    });
    
    if (!existingLead) {
      throw new AppError('Lead not found', 404);
    }
    
    // Check if user has permission to update this lead
    if (existingLead.userId !== userId && (!existingLead.teamId || existingLead.teamId !== existingLead.team?.id)) {
      throw new AppError('You do not have permission to update this lead', 403);
    }
    
    return prisma.lead.update({
      where: { id },
      data,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        team: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        campaign: {
          select: {
            id: true,
            name: true,
            platform: true
          }
        }
      }
    });
  }
  
  /**
   * Score a lead
   */
  async scoreLead(id: string, userId: string, score: number): Promise<Lead> {
    // Validate score range
    if (score < 0 || score > 100) {
      throw new AppError('Score must be between 0 and 100', 400);
    }
    
    // Check if lead exists and user has permission
    const existingLead = await this.getLeadById(id, userId);
    
    // Calculate grade based on score
    let grade = 'D';
    if (score >= 90) grade = 'A';
    else if (score >= 75) grade = 'B';
    else if (score >= 60) grade = 'C';
    else if (score >= 40) grade = 'D';
    else grade = 'F';
    
    // Update lead with new score and grade
    return this.updateLead(id, userId, { score, grade });
  }
  
  /**
   * Get all lead forms
   */
  async getAllLeadForms(userId: string, teamId?: string, page = 1, limit = 10): Promise<{ forms: LeadForm[]; total: number; page: number; limit: number }> {
    const skip = (page - 1) * limit;
    
    const where: any = {
      OR: [
        { userId },
        { teamId }
      ]
    };
    
    const [forms, total] = await Promise.all([
      prisma.leadForm.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true
            }
          },
          team: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          },
          campaign: {
            select: {
              id: true,
              name: true,
              platform: true
            }
          }
        }
      }),
      prisma.leadForm.count({ where })
    ]);
    
    return {
      forms,
      total,
      page,
      limit
    };
  }
  
  /**
   * Create a new lead form
   */
  async createLeadForm(data: LeadFormCreateInput): Promise<LeadForm> {
    return prisma.leadForm.create({
      data,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        team: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        campaign: {
          select: {
            id: true,
            name: true,
            platform: true
          }
        }
      }
    });
  }
}

export default new LeadService();
