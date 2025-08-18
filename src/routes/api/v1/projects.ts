import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../../../utils/logger';
import { authenticate } from '../../../middleware/auth';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    primaryRole: string;
    teamId?: string;
  };
}

const router = Router();
const prisma = new PrismaClient();

// Apply authentication middleware to all routes
router.use(authenticate);

// GET /api/v1/projects/stats - Get project statistics (must be before /:id route)
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      });
    }

    // Get all projects for the user
    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { userId },
          { team: { members: { some: { userId } } } }
        ]
      },
      select: {
        status: true
      }
    });

    // Calculate statistics
    const total = projects.length;
    const active = projects.filter(p => p.status === 'active').length;
    const completed = projects.filter(p => p.status === 'completed').length;
    const onHold = projects.filter(p => p.status === 'on_hold').length;
    const inactive = projects.filter(p => p.status === 'inactive').length;
    
    // Since budget field doesn't exist in schema, set to 0
    const totalBudget = 0;

    const stats = {
      total,
      active,
      completed,
      onHold,
      inactive,
      totalBudget
    };

    logger.info('Project stats fetched successfully', {
      userId,
      stats
    });

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Error fetching project stats:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to fetch project statistics'
    });
  }
});

// GET /api/v1/projects - Get all projects for the authenticated user
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      });
    }

    // Parse query parameters for filtering and pagination
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const search = req.query.search as string;
    const clientName = req.query.clientName as string;

    // Build where clause for filtering
    const whereClause: any = {
      OR: [
        { userId },
        { team: { members: { some: { userId } } } }
      ]
    };

    // Add filters
    if (status) {
      whereClause.status = status;
    }

    if (search) {
      whereClause.AND = [
        {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { clientName: { contains: search, mode: 'insensitive' } }
          ]
        }
      ];
    }

    if (clientName) {
      whereClause.clientName = { contains: clientName, mode: 'insensitive' };
    }

    // Get total count for pagination
    const total = await prisma.project.count({ where: whereClause });

    // Get projects with pagination
    const projects = await prisma.project.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            campaigns: true
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      },
      skip: (page - 1) * limit,
      take: limit
    });

    // Format response to match frontend expectations
    res.json({
      success: true,
      data: {
        projects,
        total,
        page,
        limit
      }
    });
  } catch (error) {
    logger.error('Error fetching projects:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to fetch projects'
    });
  }
});

// POST /api/v1/projects - Create a new project
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      });
    }

    const { name, description, clientName, status, color, tags, teamId, assignedMediaBuyerIds } = req.body;

    // Validate required fields
    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Project name is required'
      });
    }

    // If teamId is provided, verify user has access to the team
    if (teamId) {
      const teamAccess = await prisma.team.findFirst({
        where: {
          id: teamId,
          OR: [
            { ownerId: userId },
            { members: { some: { userId } } }
          ]
        }
      });

      if (!teamAccess) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have access to this team'
        });
      }
    }

    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        clientName: clientName?.trim() || null,
        status: status || 'active',
        color: color || null,
        tags: tags ? JSON.stringify(tags) : null,
        userId,
        teamId: teamId || null
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            campaigns: true
          }
        }
      }
    });

    logger.info('Project created successfully', {
      projectId: project.id,
      userId,
      teamId
    });

    res.status(201).json({
      success: true,
      data: project,
      message: 'Project created successfully'
    });
  } catch (error) {
    logger.error('Error creating project:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to create project'
    });
  }
});

// GET /api/v1/projects/:id - Get a specific project
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      });
    }

    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { team: { members: { some: { userId } } } }
        ]
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        campaigns: {
          select: {
            id: true,
            name: true,
            status: true,
            platform: true,
            budget: true,
            createdAt: true
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        _count: {
          select: {
            campaigns: true
          }
        }
      }
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Project not found or you do not have access to it'
      });
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    logger.error('Error fetching project:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to fetch project'
    });
  }
});

// PUT /api/v1/projects/:id - Update a project
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;
    const { name, description, clientName, status, color, tags, teamId } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      });
    }

    // Validate required fields
    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Project name is required'
      });
    }

    // Check if project exists and user has access
    const existingProject = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { team: { members: { some: { userId } } } }
        ]
      }
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Project not found or you do not have access to it'
      });
    }

    // If teamId is provided, verify user has access to the team
    if (teamId) {
      const teamAccess = await prisma.team.findFirst({
        where: {
          id: teamId,
          OR: [
            { ownerId: userId },
            { members: { some: { userId } } }
          ]
        }
      });

      if (!teamAccess) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have access to this team'
        });
      }
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        clientName: clientName?.trim() || null,
        status: status || 'active',
        color: color || null,
        tags: tags ? JSON.stringify(tags) : null,
        teamId: teamId || null
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            campaigns: true
          }
        }
      }
    });

    logger.info('Project updated successfully', {
      projectId: id,
      userId
    });

    res.json({
      success: true,
      data: updatedProject,
      message: 'Project updated successfully'
    });
  } catch (error) {
    logger.error('Error updating project:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to update project'
    });
  }
});

// DELETE /api/v1/projects/:id - Delete a project
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      });
    }

    // Check if project exists and user has access
    const existingProject = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { team: { members: { some: { userId } } } }
        ]
      },
      include: {
        _count: {
          select: {
            campaigns: true
          }
        }
      }
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Project not found or you do not have access to it'
      });
    }

    // Check if project has associated campaigns
    if (existingProject._count.campaigns > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Cannot delete project with associated campaigns. Please delete or reassign campaigns first.'
      });
    }

    await prisma.project.delete({
      where: { id }
    });

    logger.info('Project deleted successfully', {
      projectId: id,
      userId
    });

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting project:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to delete project'
    });
  }
});

// GET /api/v1/projects/media-buyers - Get available media buyers for assignment
router.get('/media-buyers', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      });
    }

    // Get media buyers from the same team or organization
    const mediaBuyers = await prisma.user.findMany({
      where: {
        // Filter by role when schema is updated
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    res.json({
      success: true,
      data: mediaBuyers
    });
  } catch (error) {
    logger.error('Error fetching media buyers:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to fetch media buyers'
    });
  }
});

// POST /api/v1/projects/:id/assign-media-buyers - Assign media buyers to project
router.post('/:id/assign-media-buyers', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;
    const { mediaBuyerIds } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      });
    }

    if (!mediaBuyerIds || !Array.isArray(mediaBuyerIds)) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Media buyer IDs must be provided as an array'
      });
    }

    // Check if project exists and user has access
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { team: { members: { some: { userId } } } }
        ]
      }
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Project not found or you do not have access to it'
      });
    }

    // Verify all media buyer IDs exist and are valid
    const validMediaBuyers = await prisma.user.findMany({
      where: {
        id: { in: mediaBuyerIds }
        // Add role filtering when schema is updated
      }
    });

    if (validMediaBuyers.length !== mediaBuyerIds.length) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'One or more media buyer IDs are invalid'
      });
    }

    // Create project assignments (assuming we have a ProjectAssignment model)
    // For now, we'll store this in a JSON field or create a simple relation
    // This is a mock implementation - adjust based on your actual schema
    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        // Store assigned media buyers in a JSON field for now
        // In production, you'd want a proper many-to-many relation
        tags: JSON.stringify({
          ...JSON.parse(project.tags || '{}'),
          assignedMediaBuyers: mediaBuyerIds
        })
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            campaigns: true
          }
        }
      }
    });

    logger.info('Media buyers assigned to project successfully', {
      projectId: id,
      userId,
      mediaBuyerIds
    });

    res.json({
      success: true,
      data: updatedProject,
      message: 'Media buyers assigned successfully'
    });
  } catch (error) {
    logger.error('Error assigning media buyers to project:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to assign media buyers'
    });
  }
});

// DELETE /api/v1/projects/:id/media-buyers/:mediaBuyerId - Remove media buyer from project
router.delete('/:id/media-buyers/:mediaBuyerId', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id, mediaBuyerId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      });
    }

    // Check if project exists and user has access
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { team: { members: { some: { userId } } } }
        ]
      }
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Project not found or you do not have access to it'
      });
    }

    // Remove media buyer from assignments
    const currentTags = JSON.parse(project.tags || '{}');
    const assignedMediaBuyers = currentTags.assignedMediaBuyers || [];
    const updatedMediaBuyers = assignedMediaBuyers.filter((id: string) => id !== mediaBuyerId);

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        tags: JSON.stringify({
          ...currentTags,
          assignedMediaBuyers: updatedMediaBuyers
        })
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            campaigns: true
          }
        }
      }
    });

    logger.info('Media buyer removed from project successfully', {
      projectId: id,
      userId,
      mediaBuyerId
    });

    res.json({
      success: true,
      data: updatedProject,
      message: 'Media buyer removed successfully'
    });
  } catch (error) {
    logger.error('Error removing media buyer from project:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to remove media buyer'
    });
  }
});

export default router;