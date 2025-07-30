import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/auth';
import { logger } from '../utils/logger';

const router = Router();

// User profile endpoints
// GET /profile - Get authenticated user profile
router.get('/profile', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const user = authReq.user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    logger.debug('User profile requested', { userId: user.id });
    
    // Transform user data to match frontend expectations
    const userProfile = {
      id: user.id,
      email: user.email,
      firstName: user.name?.split(' ')[0] || '',
      lastName: user.name?.split(' ')[1] || '',
      avatar: user.avatar || null,
      role: user.primaryRole,
      permissions: user.userRoles?.map(ur => ur.role?.name || '').filter(Boolean) || [],
      emailVerified: !!user.emailVerified,
      emailVerifiedAt: user.emailVerified || null,
      twoFactorEnabled: user.twoFactorEnabled || false,
      isActive: true,
      teamId: user.currentTeamId || null,
      // Get team info from team memberships if available
      team: user.currentTeamId ? {
        id: user.currentTeamId,
        name: 'Current Team', // Default name if actual team name not available
        role: user.teamMemberships?.find(tm => tm.teamId === user.currentTeamId)?.role || 'member'
      } : null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    
    return res.status(200).json({
      success: true,
      data: userProfile
    });
  } catch (error) {
    logger.error('Error retrieving user profile', { error });
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile'
    });
  }
}));

router.put('/profile', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const user = authReq.user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    const { firstName, lastName, timezone, locale, phone } = req.body;
    
    // Validate input data
    if (firstName && typeof firstName !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'First name must be a string'
      });
    }
    
    if (lastName && typeof lastName !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Last name must be a string'
      });
    }
    
    // Prepare update data
    const updateData: Record<string, any> = {};
    
    // Update name if both first and last name are provided
    if (firstName && lastName) {
      updateData.name = `${firstName} ${lastName}`;
    }
    
    // Update other fields if provided
    if (timezone && typeof timezone === 'string') updateData.timezone = timezone;
    if (locale && typeof locale === 'string') updateData.locale = locale;
    if (phone && typeof phone === 'string') updateData.phone = phone;
    
    // Only update if there's data to update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      });
    }
    
    // Update user in database
    const prisma = req.app.locals.prisma;
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      include: {
        userRoles: { include: { role: true } },
        teamMemberships: true
      }
    });
    
    logger.debug('User profile updated', { userId: user.id });
    
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.name?.split(' ')[0] || '',
        lastName: updatedUser.name?.split(' ')[1] || '',
        timezone: updatedUser.timezone || null,
        locale: updatedUser.locale || null,
        phone: updatedUser.phone || null,
        updatedAt: updatedUser.updatedAt
      }
    });
  } catch (error) {
    logger.error('Error updating user profile', { error });
    return res.status(500).json({
      success: false,
      message: 'Failed to update user profile'
    });
  }
}));

router.post('/avatar', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const user = authReq.user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    // Check if avatar was uploaded
    if (!req.body.avatar || typeof req.body.avatar !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Avatar image data is required (base64 encoded)'
      });
    }
    
    const avatarData = req.body.avatar;
    
    // Validate avatar data (basic validation for base64 image)
    if (!avatarData.startsWith('data:image/')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image format. Must be base64 encoded image.'
      });
    }
    
    // In a production environment, we would:
    // 1. Process the image (resize, compress)
    // 2. Upload to cloud storage (S3, GCS, etc.)
    // 3. Store the URL in the database
    
    // For now, we'll simulate storing the avatar URL
    const avatarUrl = `https://adsellers-avatars.example.com/user-${user.id}-${Date.now()}.jpg`;
    
    // Update user in database
    const prisma = req.app.locals.prisma;
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        avatar: avatarUrl
      }
    });
    
    logger.debug('User avatar updated', { userId: user.id });
    
    return res.status(200).json({
      success: true,
      message: 'Avatar updated successfully',
      data: {
        avatar: updatedUser.avatar
      }
    });
  } catch (error) {
    logger.error('Error uploading avatar', { error });
    return res.status(500).json({
      success: false,
      message: 'Failed to upload avatar'
    });
  }
}));

router.get('/teams', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const user = authReq.user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    // Get user's team memberships from database
    const prisma = req.app.locals.prisma;
    const teamMemberships = await prisma.teamMembership.findMany({
      where: { userId: user.id },
      include: {
        team: true
      }
    });
    
    // Format teams data for response
    const teams = teamMemberships.map((membership: any) => ({
      id: membership.team.id,
      name: membership.team.name,
      role: membership.role,
      permissions: membership.permissions,
      joinedAt: membership.joinedAt,
      isCurrentTeam: membership.teamId === user.currentTeamId
    }));
    
    logger.debug('User teams retrieved', { userId: user.id, teamCount: teams.length });
    
    return res.status(200).json({
      success: true,
      data: teams
    });
  } catch (error) {
    logger.error('Error retrieving user teams', { error });
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user teams'
    });
  }
}));

router.post('/teams', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const user = authReq.user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    // Validate team data
    const { name } = req.body;
    
    if (!name || typeof name !== 'string' || name.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Team name is required and must be at least 3 characters'
      });
    }
    
    const prisma = req.app.locals.prisma;
    
    // Create the team and add the user as owner in a transaction
    const result = await prisma.$transaction(async (tx: any) => {
      // Create the team
      const team = await tx.team.create({
        data: {
          name: name.trim(),
          ownerId: user.id
        }
      });
      
      // Add the user as a team member with owner role
      const teamMembership = await tx.teamMembership.create({
        data: {
          teamId: team.id,
          userId: user.id,
          role: 'owner',
          permissions: ['manage_team', 'invite_members', 'manage_campaigns', 'view_analytics'],
          joinedAt: new Date()
        },
        include: {
          team: true
        }
      });
      
      // Update user's current team if they don't have one
      if (!user.currentTeamId) {
        await tx.user.update({
          where: { id: user.id },
          data: { currentTeamId: team.id }
        });
      }
      
      return teamMembership;
    });
    
    logger.debug('Team created', { userId: user.id, teamId: result.team.id });
    
    return res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: {
        id: result.team.id,
        name: result.team.name,
        role: result.role,
        permissions: result.permissions,
        joinedAt: result.joinedAt,
        isCurrentTeam: !user.currentTeamId || user.currentTeamId === result.team.id
      }
    });
  } catch (error) {
    logger.error('Error creating team', { error });
    return res.status(500).json({
      success: false,
      message: 'Failed to create team'
    });
  }
}));

router.get('/activities', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const user = authReq.user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    // Get pagination parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    
    // Get user activities from database
    const prisma = req.app.locals.prisma;
    const activities = await prisma.userActivity.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
      include: {
        campaign: true,
        adAccount: true
      }
    });
    
    // Get total count for pagination
    const totalCount = await prisma.userActivity.count({
      where: { userId: user.id }
    });
    
    // Format activities for response
    const formattedActivities = activities.map((activity: any) => ({
      id: activity.id,
      type: activity.type,
      action: activity.action,
      description: activity.description,
      metadata: activity.metadata,
      resourceType: activity.resourceType,
      resourceId: activity.resourceId,
      campaign: activity.campaign ? {
        id: activity.campaign.id,
        name: activity.campaign.name
      } : null,
      adAccount: activity.adAccount ? {
        id: activity.adAccount.id,
        name: activity.adAccount.name,
        platform: activity.adAccount.platform
      } : null,
      createdAt: activity.createdAt
    }));
    
    logger.debug('User activities retrieved', { userId: user.id, count: activities.length });
    
    return res.status(200).json({
      success: true,
      data: formattedActivities,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    logger.error('Error retrieving user activities', { error });
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user activities'
    });
  }
}));

export { router as userRoutes };
