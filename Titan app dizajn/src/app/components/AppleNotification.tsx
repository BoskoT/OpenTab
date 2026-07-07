import { motion, PanInfo, useDragControls } from "motion/react";
import { useEffect, useState } from "react";
import { Dumbbell, ShoppingBag, Bell, CheckCircle2, Info, AlertCircle } from "lucide-react";

export type NotificationType = 'success' | 'info' | 'alert' | 'membership' | 'shop' | 'general';

export interface NotificationData {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  duration?: number;
  timestamp?: string;
}

// Get icon and color based on notification type
const getNotificationConfig = (type: NotificationType) => {
  switch (type) {
    case 'success':
      return {
        icon: CheckCircle2,
        iconColor: '#00E676',
        iconBg: 'rgba(0, 230, 118, 0.12)',
      };
    case 'alert':
      return {
        icon: AlertCircle,
        iconColor: '#FF453A',
        iconBg: 'rgba(255, 69, 58, 0.12)',
      };
    case 'info':
      return {
        icon: Info,
        iconColor: '#5AC8FA',
        iconBg: 'rgba(90, 200, 250, 0.12)',
      };
    case 'membership':
      return {
        icon: Dumbbell,
        iconColor: '#B794F4',
        iconBg: 'rgba(183, 148, 244, 0.12)',
      };
    case 'shop':
      return {
        icon: ShoppingBag,
        iconColor: '#FFB340',
        iconBg: 'rgba(255, 179, 64, 0.12)',
      };
    case 'general':
    default:
      return {
        icon: Bell,
        iconColor: 'rgba(255, 255, 255, 0.6)',
        iconBg: 'rgba(255, 255, 255, 0.08)',
      };
  }
};

interface AppleNotificationProps {
  notification: NotificationData;
  onDismiss: (id: string) => void;
  index: number;
}

export function AppleNotification({ notification, onDismiss, index }: AppleNotificationProps) {
  const [isPressed, setIsPressed] = useState(false);
  const dragControls = useDragControls();
  const config = getNotificationConfig(notification.type);
  const Icon = config.icon;
  const duration = notification.duration || 4000;

  // Auto-dismiss
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [notification.id, duration, onDismiss]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    // Dismiss if dragged up significantly
    if (info.offset.y < -60 || info.velocity.y < -500) {
      onDismiss(notification.id);
    }
  };

  // Format timestamp
  const timeAgo = notification.timestamp || 'sada';

  return (
    <motion.div
      initial={{ 
        opacity: 0, 
        y: -120,
        scale: 0.94,
      }}
      animate={{ 
        opacity: 1, 
        y: 0,
        scale: 1,
      }}
      exit={{ 
        opacity: 0,
        y: -120,
        scale: 0.88,
        transition: { 
          duration: 0.35,
          ease: [0.4, 0, 0.2, 1]
        }
      }}
      transition={{ 
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
      drag="y"
      dragControls={dragControls}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.2, bottom: 0 }}
      onDragEnd={handleDragEnd}
      onTapStart={() => setIsPressed(true)}
      onTap={() => setIsPressed(false)}
      onTapCancel={() => setIsPressed(false)}
      whileTap={{ scale: 0.98 }}
      className="fixed left-0 right-0 z-[100] px-4 cursor-pointer"
      style={{
        top: `${60 + (index * 8)}px`,
      }}
    >
      <motion.div
        animate={{
          scale: isPressed ? 0.98 : 1,
        }}
        transition={{ duration: 0.15 }}
        className="mx-auto max-w-md"
      >
        {/* iOS-Style Notification Card */}
        <div
          className="relative overflow-hidden"
          style={{
            borderRadius: '20px',
            background: 'rgba(28, 28, 30, 0.92)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            backdropFilter: 'blur(40px)',
            WebkitBackdropFilter: 'blur(40px)',
            boxShadow: `
              0 20px 40px rgba(0, 0, 0, 0.5),
              0 0 0 0.5px rgba(255, 255, 255, 0.1) inset,
              0 1px 2px rgba(255, 255, 255, 0.12) inset
            `,
          }}
        >
          {/* Content */}
          <div className="flex items-start gap-3 p-4">
            {/* App Icon - Glassy Circle */}
            <div
              className="flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center"
              style={{
                background: config.iconBg,
                border: '1px solid rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
              }}
            >
              <Icon 
                className="w-5 h-5" 
                strokeWidth={2}
                style={{ color: config.iconColor }}
              />
            </div>

            {/* Text Content */}
            <div className="flex-1 min-w-0 pt-0.5">
              {/* Title & Time */}
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 
                  className="text-[15px] leading-tight truncate"
                  style={{ 
                    fontWeight: 600,
                    color: 'rgba(255, 255, 255, 0.92)',
                  }}
                >
                  {notification.title}
                </h3>
                <span 
                  className="text-[13px] leading-none flex-shrink-0"
                  style={{ 
                    fontWeight: 500,
                    color: 'rgba(255, 255, 255, 0.35)',
                  }}
                >
                  {timeAgo}
                </span>
              </div>

              {/* Message */}
              <p 
                className="text-[14px] leading-snug"
                style={{ 
                  fontWeight: 400,
                  color: 'rgba(255, 255, 255, 0.7)',
                }}
              >
                {notification.message}
              </p>
            </div>
          </div>

          {/* Subtle bottom glow accent */}
          <div 
            className="absolute bottom-0 left-0 right-0 h-px opacity-40"
            style={{
              background: `linear-gradient(to right, transparent, ${config.iconColor}40, transparent)`,
            }}
          />
        </div>

        {/* Swipe Indicator - Subtle hint */}
        <div className="flex justify-center mt-2 opacity-20">
          <div 
            className="w-10 h-1 rounded-full"
            style={{
              background: 'rgba(255, 255, 255, 0.3)',
            }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

// Container for managing multiple notifications
interface NotificationContainerProps {
  notifications: NotificationData[];
  onDismiss: (id: string) => void;
}

export function NotificationContainer({ notifications, onDismiss }: NotificationContainerProps) {
  // Show up to 3 notifications, newest first
  const visibleNotifications = notifications.slice(-3).reverse();

  return (
    <>
      {visibleNotifications.map((notification, index) => (
        <AppleNotification
          key={notification.id}
          notification={notification}
          onDismiss={onDismiss}
          index={index}
        />
      ))}
    </>
  );
}
