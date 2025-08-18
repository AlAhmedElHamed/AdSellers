export type NotificationType = 'campaign' | 'alert' | 'recommendation' | 'support' | 'system';

export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Notification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: {
    campaignId?: string;
    userId?: string;
    organizationId?: string;
    [key: string]: any;
  };
}

export interface NotificationTarget {
  type: 'role' | 'user' | 'organization';
  value: string;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  targets: NotificationTarget[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<NotificationType, number>;
  byPriority: Record<NotificationPriority, number>;
}
