export type NotificationType = 'SMS' | 'EMAIL' | 'PUSH' | 'IN_APP';
export type NotificationStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'READ';
export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  status: NotificationStatus;
  priority: NotificationPriority;
  title: string;
  message: string;
  recipient: string;
  metadata?: {
    bookingId?: string;
    groupId?: string;
    driverId?: string;
    roomId?: string;
    vehicleId?: string;
    actionUrl?: string;
    [key: string]: any;
  };
  scheduledAt?: string;
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationResult {
  success: boolean;
  notification: Notification;
  messageId?: string;
  error?: string;
}