import { useState, useCallback } from 'react';
import { NotificationState } from '../types/Playlist'
export const useNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationState[]>([]);

  const addNotification = useCallback((
    type: NotificationState['type'], 
    message: string
  ) => {
    const id = Date.now().toString();
    const newNotification: NotificationState = {
      type,
      message,
      id
    };

    setNotifications(prev => [...prev, newNotification]);
    return id;
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications
  };
};