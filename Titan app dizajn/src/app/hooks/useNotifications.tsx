import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { NotificationData, NotificationType } from "../components/AppleNotification";

interface NotificationContextType {
  notifications: NotificationData[];
  showNotification: (title: string, message: string, type?: NotificationType, duration?: number) => string;
  dismissNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);

  const showNotification = useCallback((
    title: string,
    message: string,
    type: NotificationType = 'general',
    duration: number = 4000
  ) => {
    const id = `notification-${Date.now()}-${Math.random()}`;
    
    // Get current time for timestamp
    const now = new Date();
    const timestamp = 'sada';

    const newNotification: NotificationData = {
      id,
      title,
      message,
      type,
      duration,
      timestamp,
    };

    setNotifications(prev => [...prev, newNotification]);
    return id;
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      showNotification, 
      dismissNotification,
      clearAllNotifications 
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
