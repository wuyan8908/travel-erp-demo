'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { GET_NOTIFICATIONS, MARK_NOTIFICATION_AS_READ } from '@/lib/graphql';
import { Notification, NotificationType, NotificationPriority } from '@/types';
import { Bell, Mail, MessageSquare, Smartphone, X, Check, Clock, AlertCircle } from 'lucide-react';

interface NotificationCenterProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationCenter({ userId, isOpen, onClose }: NotificationCenterProps) {
  const [selectedTab, setSelectedTab] = useState<'all' | 'unread'>('all');

  const { data, loading, error, refetch } = useQuery(GET_NOTIFICATIONS, {
    variables: { userId, limit: 50 },
    skip: !isOpen,
    errorPolicy: 'all',
  });

  const [markAsRead] = useMutation(MARK_NOTIFICATION_AS_READ, {
    onCompleted: () => refetch(),
  });

  const notifications = data?.notifications || [];
  const unreadNotifications = notifications.filter((n: Notification) => !n.readAt);

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markAsRead({ variables: { id: notificationId } });
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'EMAIL':
        return <Mail className="h-4 w-4" />;
      case 'SMS':
        return <Smartphone className="h-4 w-4" />;
      case 'PUSH':
        return <Bell className="h-4 w-4" />;
      case 'IN_APP':
        return <MessageSquare className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: NotificationPriority) => {
    switch (priority) {
      case 'URGENT':
        return 'text-red-600 bg-red-100';
      case 'HIGH':
        return 'text-orange-600 bg-orange-100';
      case 'NORMAL':
        return 'text-blue-600 bg-blue-100';
      case 'LOW':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-blue-600 bg-blue-100';
    }
  };

  const getStatusIcon = (notification: Notification) => {
    if (notification.readAt) {
      return <Check className="h-4 w-4 text-green-600" />;
    }

    switch (notification.status) {
      case 'PENDING':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'SENT':
        return <Check className="h-4 w-4 text-blue-600" />;
      case 'DELIVERED':
        return <Check className="h-4 w-4 text-green-600" />;
      case 'FAILED':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const filteredNotifications = selectedTab === 'unread'
    ? unreadNotifications
    : notifications;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />

      <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-4">
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
            {unreadNotifications.length > 0 && (
              <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold text-white bg-red-600 rounded-full">
                {unreadNotifications.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setSelectedTab('all')}
            className={`flex-1 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              selectedTab === 'all'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            onClick={() => setSelectedTab('unread')}
            className={`flex-1 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              selectedTab === 'unread'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Unread ({unreadNotifications.length})
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-32 px-6 text-center text-gray-500">
              <AlertCircle className="mb-2 h-8 w-8 text-orange-500" />
              <p className="text-sm">通知服务暂时不可用，不影响排班和业务操作。</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-gray-500">
              <Bell className="h-8 w-8 mb-2" />
              <p className="text-sm">
                {selectedTab === 'unread' ? 'No unread notifications' : 'No notifications'}
              </p>
            </div>
          ) : (
            <div className="space-y-2 p-4">
              {filteredNotifications.map((notification: Notification) => (
                <div
                  key={notification.id}
                  className={`p-3 rounded-lg border transition-colors hover:bg-gray-50 ${
                    notification.readAt
                      ? 'bg-white border-gray-200'
                      : 'bg-blue-50 border-blue-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      {/* Notification Icon */}
                      <div className={`p-2 rounded-full ${getPriorityColor(notification.priority)}`}>
                        {getNotificationIcon(notification.type)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {notification.title}
                          </h4>
                          {getStatusIcon(notification)}
                        </div>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {notification.message}
                        </p>

                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span className="capitalize">{notification.type.toLowerCase()}</span>
                          <span>•</span>
                          <span>{new Date(notification.createdAt).toLocaleString()}</span>
                          {notification.metadata?.bookingId && (
                            <>
                              <span>•</span>
                              <span>Booking #{notification.metadata.bookingId.slice(-6)}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Mark as Read Button */}
                    {!notification.readAt && (
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        className="ml-2 text-blue-600 hover:text-blue-800 transition-colors"
                        title="Mark as read"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Action Button */}
                  {notification.metadata?.actionUrl && (
                    <div className="mt-3">
                      <a
                        href={notification.metadata.actionUrl}
                        className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        View Details →
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
