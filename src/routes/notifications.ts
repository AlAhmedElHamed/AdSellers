import express from 'express';
import { authorize } from '../middleware/auth';
import { NotificationService } from '../services/NotificationService';
import { AuthenticatedRequest } from '../types/auth';

const router = express.Router();
const notificationService = new NotificationService();

// Get all notifications (admin only)
router.get('/admin/notifications', authorize(['admin', 'super_admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const notifications = await notificationService.getAllNotifications();
    res.json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch notifications',
    });
  }
});

// Create notification (admin only)
router.post('/admin/notifications', authorize(['admin', 'super_admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const notificationData = req.body;
    const notification = await notificationService.createNotification({
      ...notificationData,
      createdBy: req.user?.id,
    });
    
    res.status(201).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create notification',
    });
  }
});

// Update notification (admin only)
router.put('/admin/notifications/:id', authorize(['admin', 'super_admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const notification = await notificationService.updateNotification(id, updateData);
    
    res.json({
      success: true,
      data: notification,
    });
  } catch (error) {
    console.error('Error updating notification:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update notification',
    });
  }
});

// Delete notification (admin only)
router.delete('/admin/notifications/:id', authorize(['admin', 'super_admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    await notificationService.deleteNotification(id);
    
    res.json({
      success: true,
      message: 'Notification deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete notification',
    });
  }
});

// Send notification immediately (admin only)
router.post('/admin/notifications/:id/send', authorize(['admin', 'super_admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const result = await notificationService.sendNotification(id);
    
    res.json({
      success: true,
      data: result,
      message: 'Notification sent successfully',
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send notification',
    });
  }
});

// Get user notifications (for dashboard display)
router.get('/notifications/user', authorize(['admin', 'super_admin', 'tech_support', 'agency', 'media_buyer']), async (req: AuthenticatedRequest, res) => {
  try {
    const userRole = req.user?.role;
    const userId = req.user?.id;
    
    const notifications = await notificationService.getUserNotifications(userRole, userId);
    
    res.json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    console.error('Error fetching user notifications:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user notifications',
    });
  }
});

// Mark notification as read
router.post('/notifications/:id/read', authorize(['admin', 'super_admin', 'tech_support', 'agency', 'media_buyer']), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    await notificationService.markAsRead(id, userId);
    
    res.json({
      success: true,
      message: 'Notification marked as read',
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark notification as read',
    });
  }
});

// Get notification statistics (admin only)
router.get('/admin/notifications/stats', authorize(['admin', 'super_admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const stats = await notificationService.getNotificationStats();
    
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch notification statistics',
    });
  }
});

export default router;
