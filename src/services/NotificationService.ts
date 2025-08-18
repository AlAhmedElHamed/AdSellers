import { v4 as uuidv4 } from 'uuid';

// Types
interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  targetRoles: string[];
  targetUsers?: string[];
  scheduledFor?: Date;
  expiresAt?: Date;
  isActive: boolean;
  createdAt: Date;
  createdBy: string;
  sentCount: number;
  readCount: number;
  readBy: string[];
}

interface NotificationFormData {
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  targetRoles: string[];
  targetUsers?: string[];
  scheduledFor?: Date;
  expiresAt?: Date;
  isActive: boolean;
  createdBy?: string;
}

interface NotificationStats {
  total: number;
  active: number;
  scheduled: number;
  totalSent: number;
  byType: {
    info: number;
    warning: number;
    error: number;
    success: number;
  };
  byPriority: {
    low: number;
    medium: number;
    high: number;
    urgent: number;
  };
}

export class NotificationService {
  private notifications: Notification[] = [];

  constructor() {
    // Initialize with some mock notifications for demonstration
    this.initializeMockData();
  }

  private initializeMockData() {
    const mockNotifications: Notification[] = [
      {
        id: uuidv4(),
        title: 'System Maintenance Scheduled',
        message: 'System maintenance is scheduled for tonight at 2 AM EST. Expected downtime: 30 minutes.',
        type: 'warning',
        priority: 'high',
        targetRoles: ['admin', 'super_admin', 'tech_support'],
        scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        isActive: true,
        createdAt: new Date(),
        createdBy: 'system',
        sentCount: 0,
        readCount: 0,
        readBy: [],
      },
      {
        id: uuidv4(),
        title: 'New Feature Release',
        message: 'We have released new analytics features. Check out the enhanced dashboard capabilities!',
        type: 'success',
        priority: 'medium',
        targetRoles: ['agency', 'media_buyer'],
        isActive: true,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        createdBy: 'admin',
        sentCount: 15,
        readCount: 12,
        readBy: [],
      },
      {
        id: uuidv4(),
        title: 'Security Alert',
        message: 'Unusual login activity detected. Please review your account security settings.',
        type: 'error',
        priority: 'urgent',
        targetRoles: ['admin', 'super_admin'],
        isActive: true,
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        createdBy: 'security-system',
        sentCount: 3,
        readCount: 1,
        readBy: [],
      },
      {
        id: uuidv4(),
        title: 'Monthly Report Available',
        message: 'Your monthly performance report is now available in the Reports section.',
        type: 'info',
        priority: 'low',
        targetRoles: ['agency', 'media_buyer', 'admin'],
        isActive: true,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        createdBy: 'system',
        sentCount: 25,
        readCount: 20,
        readBy: [],
      },
    ];

    this.notifications = mockNotifications;
  }

  async getAllNotifications(): Promise<Notification[]> {
    // Sort by creation date (newest first)
    return this.notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createNotification(data: NotificationFormData): Promise<Notification> {
    const notification: Notification = {
      id: uuidv4(),
      title: data.title,
      message: data.message,
      type: data.type,
      priority: data.priority,
      targetRoles: data.targetRoles,
      targetUsers: data.targetUsers,
      scheduledFor: data.scheduledFor,
      expiresAt: data.expiresAt,
      isActive: data.isActive,
      createdAt: new Date(),
      createdBy: data.createdBy || 'admin',
      sentCount: 0,
      readCount: 0,
      readBy: [],
    };

    this.notifications.push(notification);
    console.log('📢 Notification created:', notification.title);
    
    // If not scheduled, send immediately
    if (!data.scheduledFor && data.isActive) {
      await this.sendNotification(notification.id);
    }

    return notification;
  }

  async updateNotification(id: string, updateData: Partial<NotificationFormData>): Promise<Notification> {
    const notificationIndex = this.notifications.findIndex(n => n.id === id);
    if (notificationIndex === -1) {
      throw new Error('Notification not found');
    }

    const notification = this.notifications[notificationIndex];
    
    // Update fields
    Object.assign(notification, {
      ...updateData,
      // Don't allow updating these system fields
      id: notification.id,
      createdAt: notification.createdAt,
      createdBy: notification.createdBy,
      sentCount: notification.sentCount,
      readCount: notification.readCount,
      readBy: notification.readBy,
    });

    this.notifications[notificationIndex] = notification;
    console.log('📝 Notification updated:', notification.title);

    return notification;
  }

  async deleteNotification(id: string): Promise<void> {
    const notificationIndex = this.notifications.findIndex(n => n.id === id);
    if (notificationIndex === -1) {
      throw new Error('Notification not found');
    }

    const notification = this.notifications[notificationIndex];
    this.notifications.splice(notificationIndex, 1);
    console.log('🗑️ Notification deleted:', notification.title);
  }

  async sendNotification(id: string): Promise<{ sent: number; failed: number }> {
    const notification = this.notifications.find(n => n.id === id);
    if (!notification) {
      throw new Error('Notification not found');
    }

    if (!notification.isActive) {
      throw new Error('Cannot send inactive notification');
    }

    // Check if notification has expired
    if (notification.expiresAt && new Date() > notification.expiresAt) {
      throw new Error('Cannot send expired notification');
    }

    // Simulate sending to users based on target roles
    const targetUserCount = this.getTargetUserCount(notification.targetRoles);
    
    // Simulate some failures (5% failure rate)
    const failureRate = 0.05;
    const failed = Math.floor(targetUserCount * failureRate);
    const sent = targetUserCount - failed;

    // Update notification stats
    notification.sentCount += sent;
    
    console.log(`📨 Notification sent: "${notification.title}" to ${sent} users (${failed} failed)`);
    
    return { sent, failed };
  }

  async getUserNotifications(userRole?: string, userId?: string): Promise<Notification[]> {
    if (!userRole) {
      return [];
    }

    // Filter notifications for the user's role
    const userNotifications = this.notifications.filter(notification => {
      // Check if notification is active and not expired
      if (!notification.isActive) return false;
      if (notification.expiresAt && new Date() > notification.expiresAt) return false;
      
      // Check if user's role is in target roles
      if (notification.targetRoles.includes(userRole)) return true;
      
      // Check if user is specifically targeted
      if (notification.targetUsers && userId && notification.targetUsers.includes(userId)) return true;
      
      return false;
    });

    // Sort by priority and creation date
    return userNotifications.sort((a, b) => {
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
  }

  async markAsRead(notificationId: string, userId?: string): Promise<void> {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (!notification) {
      throw new Error('Notification not found');
    }

    if (userId && !notification.readBy.includes(userId)) {
      notification.readBy.push(userId);
      notification.readCount = notification.readBy.length;
      console.log(`✅ Notification marked as read by user ${userId}: "${notification.title}"`);
    }
  }

  async getNotificationStats(): Promise<NotificationStats> {
    const now = new Date();
    
    const stats: NotificationStats = {
      total: this.notifications.length,
      active: this.notifications.filter(n => n.isActive).length,
      scheduled: this.notifications.filter(n => 
        n.scheduledFor && new Date(n.scheduledFor) > now
      ).length,
      totalSent: this.notifications.reduce((sum, n) => sum + n.sentCount, 0),
      byType: {
        info: this.notifications.filter(n => n.type === 'info').length,
        warning: this.notifications.filter(n => n.type === 'warning').length,
        error: this.notifications.filter(n => n.type === 'error').length,
        success: this.notifications.filter(n => n.type === 'success').length,
      },
      byPriority: {
        low: this.notifications.filter(n => n.priority === 'low').length,
        medium: this.notifications.filter(n => n.priority === 'medium').length,
        high: this.notifications.filter(n => n.priority === 'high').length,
        urgent: this.notifications.filter(n => n.priority === 'urgent').length,
      },
    };

    return stats;
  }

  private getTargetUserCount(targetRoles: string[]): number {
    // Mock user counts per role
    const roleUserCounts: Record<string, number> = {
      super_admin: 2,
      admin: 5,
      tech_support: 8,
      agency: 15,
      media_buyer: 25,
    };

    return targetRoles.reduce((total, role) => {
      return total + (roleUserCounts[role] || 0);
    }, 0);
  }

  // Method to process scheduled notifications (would be called by a cron job)
  async processScheduledNotifications(): Promise<void> {
    const now = new Date();
    const scheduledNotifications = this.notifications.filter(n => 
      n.isActive && 
      n.scheduledFor && 
      new Date(n.scheduledFor) <= now &&
      n.sentCount === 0 // Only send once
    );

    for (const notification of scheduledNotifications) {
      try {
        await this.sendNotification(notification.id);
        console.log(`⏰ Scheduled notification sent: "${notification.title}"`);
      } catch (error) {
        console.error(`Failed to send scheduled notification "${notification.title}":`, error);
      }
    }
  }
}
