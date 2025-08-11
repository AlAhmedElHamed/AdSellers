import { Router, Request, Response } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../types/auth';
import { logger } from '../utils/logger';
import { db as prisma } from '../config/database';

const router = Router();

// Apply authentication middleware to all team routes
router.use(authenticate);

// Apply role-based authorization to allow admin, super_admin, and tech_support access
router.use(authorize('admin', 'super_admin', 'tech_support'));

// GET /api/v1/teams - List teams with pagination and filtering
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const {
      search = '',
      status = '',
      page = '1',
      limit = '10'
    } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    // Build where clause for filtering
    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (status && status !== '') {
      where.isActive = status === 'active';
    }

    // Get teams with pagination
    const [teams, total] = await Promise.all([
      prisma.team.findMany({
        where,
        skip: offset,
        take: limitNum,
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  avatar: true
                }
              }
            }
          },
          _count: {
            select: {
              members: true,
              campaigns: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.team.count({ where })
    ]);

    // Transform teams data
    const transformedTeams = teams.map(team => ({
      id: team.id,
      name: team.name,
      description: team.description,
      isActive: team.isActive,
      memberCount: team._count.members,
      campaignCount: team._count.campaigns,
      members: team.members.map(member => ({
        id: member.user.id,
        name: member.user.name,
        email: member.user.email,
        avatar: member.user.avatar,
        role: member.role,
        joinedAt: member.joinedAt
      })),
      createdAt: team.createdAt,
      updatedAt: team.updatedAt
    }));

    logger.info('Teams retrieved successfully', {
      userId: authReq.user?.id,
      count: teams.length,
      total,
      page: pageNum,
      limit: limitNum
    });

    return res.status(200).json({
      success: true,
      data: {
        teams: transformedTeams,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    logger.error('Error retrieving teams', { error, userId: authReq.user?.id });
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve teams'
    });
  }
}));

// GET /api/v1/teams/:id - Get specific team
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { id } = req.params;

    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true
              }
            }
          }
        },
        campaigns: {
          select: {
            id: true,
            name: true,
            status: true,
            budget: true,
            createdAt: true
          }
        },
        _count: {
          select: {
            members: true,
            campaigns: true
          }
        }
      }
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    const transformedTeam = {
      id: team.id,
      name: team.name,
      description: team.description,
      isActive: team.isActive,
      memberCount: team._count.members,
      campaignCount: team._count.campaigns,
      members: team.members.map(member => ({
        id: member.user.id,
        name: member.user.name,
        email: member.user.email,
        avatar: member.user.avatar,
        role: member.role,
        joinedAt: member.joinedAt
      })),
      campaigns: team.campaigns,
      createdAt: team.createdAt,
      updatedAt: team.updatedAt
    };

    logger.info('Team retrieved successfully', {
      userId: authReq.user?.id,
      teamId: id
    });

    return res.status(200).json({
      success: true,
      data: transformedTeam
    });
  } catch (error) {
    logger.error('Error retrieving team', { error, userId: authReq.user?.id });
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve team'
    });
  }
}));

// POST /api/v1/teams - Create new team
router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Team name is required'
      });
    }

    const team = await prisma.team.create({
      data: {
        name,
        description: description || '',
        isActive: true
      },
      include: {
        _count: {
          select: {
            members: true,
            campaigns: true
          }
        }
      }
    });

    const transformedTeam = {
      id: team.id,
      name: team.name,
      description: team.description,
      isActive: team.isActive,
      memberCount: team._count.members,
      campaignCount: team._count.campaigns,
      members: [],
      createdAt: team.createdAt,
      updatedAt: team.updatedAt
    };

    logger.info('Team created successfully', {
      userId: authReq.user?.id,
      teamId: team.id,
      teamName: name
    });

    return res.status(201).json({
      success: true,
      data: transformedTeam,
      message: 'Team created successfully'
    });
  } catch (error) {
    logger.error('Error creating team', { error, userId: authReq.user?.id });
    return res.status(500).json({
      success: false,
      message: 'Failed to create team'
    });
  }
}));

// PUT /api/v1/teams/:id - Update team
router.put('/:id', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    const existingTeam = await prisma.team.findUnique({
      where: { id }
    });

    if (!existingTeam) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive;

    const team = await prisma.team.update({
      where: { id },
      data: updateData,
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true
              }
            }
          }
        },
        _count: {
          select: {
            members: true,
            campaigns: true
          }
        }
      }
    });

    const transformedTeam = {
      id: team.id,
      name: team.name,
      description: team.description,
      isActive: team.isActive,
      memberCount: team._count.members,
      campaignCount: team._count.campaigns,
      members: team.members.map(member => ({
        id: member.user.id,
        name: member.user.name,
        email: member.user.email,
        avatar: member.user.avatar,
        role: member.role,
        joinedAt: member.joinedAt
      })),
      createdAt: team.createdAt,
      updatedAt: team.updatedAt
    };

    logger.info('Team updated successfully', {
      userId: authReq.user?.id,
      teamId: id
    });

    return res.status(200).json({
      success: true,
      data: transformedTeam,
      message: 'Team updated successfully'
    });
  } catch (error) {
    logger.error('Error updating team', { error, userId: authReq.user?.id });
    return res.status(500).json({
      success: false,
      message: 'Failed to update team'
    });
  }
}));

// DELETE /api/v1/teams/:id - Delete team
router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { id } = req.params;

    const existingTeam = await prisma.team.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            members: true,
            campaigns: true
          }
        }
      }
    });

    if (!existingTeam) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Check if team has active members or campaigns
    if (existingTeam._count.members > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete team with active members. Please remove all members first.'
      });
    }

    if (existingTeam._count.campaigns > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete team with active campaigns. Please remove all campaigns first.'
      });
    }

    await prisma.team.delete({
      where: { id }
    });

    logger.info('Team deleted successfully', {
      userId: authReq.user?.id,
      teamId: id
    });

    return res.status(200).json({
      success: true,
      message: 'Team deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting team', { error, userId: authReq.user?.id });
    return res.status(500).json({
      success: false,
      message: 'Failed to delete team'
    });
  }
}));

export default router;