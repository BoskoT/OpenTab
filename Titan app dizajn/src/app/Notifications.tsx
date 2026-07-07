import { BottomNav } from './components/BottomNav';
import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, type PanInfo } from 'motion/react';
import { ChevronLeft, Trash2, Bell, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router';

// Theme tokens
const TOKENS = {
  accent: {
    activeGreen: '#00E676',
    softRed: '#FF453A',
    warmAmber: '#FFB340',
  },
  border: {
    glass: 'rgba(255, 255, 255, 0.08)',
  },
  delete: {
    background: 'rgba(255, 69, 58, 0.15)',
    border: 'rgba(255, 69, 58, 0.25)',
    icon: 'rgba(255, 69, 58, 0.8)',
  },
};

// Fixed card dimensions
const CARD_HEIGHT = 88;
const CARD_HEIGHT_EXPANDED = 'auto';
const DELETE_THRESHOLD = 175;
const GAP = 8;

// Mock notification data with sender images
const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    sender: 'Yoga Flow Class',
    message: 'Your reservation for tomorrow at 09:00 is confirmed. We look forward to seeing you there!',
    time: '2 min ago',
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e067?w=100&q=80',
    accent: null,
    link: '/classes/1',
  },
  {
    id: 2,
    sender: 'Fitness Titan',
    message: 'Your membership expires in 5 days. Renew now to keep access to all premium features and classes.',
    time: '1 hour ago',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=100&q=80',
    accent: 'amber',
    link: '/memberships',
  },
  {
    id: 3,
    sender: 'HIIT Blast',
    message: 'Class canceled due to trainer unavailability. We apologize for any inconvenience.',
    time: '3 hours ago',
    image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=100&q=80',
    accent: 'red',
    link: '/classes',
  },
  {
    id: 4,
    sender: 'Sarah Chen',
    message: 'Great session today! See you next week.',
    time: 'Yesterday',
    image: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?w=100&q=80',
    accent: null,
    link: null,
  },
  {
    id: 5,
    sender: 'Power Lift Session',
    message: 'Spot available for tomorrow at 14:00. Reserve now before it fills up!',
    time: 'Yesterday',
    image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=100&q=80',
    accent: 'green',
    link: '/classes/5',
  },
  {
    id: 6,
    sender: 'Fitness Titan',
    message: 'Weekly summary: 4 workouts completed. Keep it up!',
    time: '2 days ago',
    image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=100&q=80',
    accent: null,
    link: null,
  },
  {
    id: 7,
    sender: 'Yoga Flow Class',
    message: 'Your reservation for tomorrow at 09:00 is confirmed. We look forward to seeing you there!',
    time: '2 min ago',
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e067?w=100&q=80',
    accent: null,
    link: '/classes/1',
  },
  {
    id: 8,
    sender: 'Fitness Titan',
    message: 'Your membership expires in 5 days. Renew now to keep access to all premium features and classes.',
    time: '1 hour ago',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=100&q=80',
    accent: 'amber',
    link: '/memberships',
  },
  {
    id: 9,
    sender: 'HIIT Blast',
    message: 'Class canceled due to trainer unavailability. We apologize for any inconvenience.',
    time: '3 hours ago',
    image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=100&q=80',
    accent: 'red',
    link: '/classes',
  },
  {
    id: 10,
    sender: 'Sarah Chen',
    message: 'Great session today! See you next week.',
    time: 'Yesterday',
    image: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?w=100&q=80',
    accent: null,
    link: null,
  },
  {
    id: 11,
    sender: 'Power Lift Session',
    message: 'Spot available for tomorrow at 14:00. Reserve now before it fills up!',
    time: 'Yesterday',
    image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=100&q=80',
    accent: 'green',
    link: '/classes/5',
  },
  {
    id: 12,
    sender: 'Fitness Titan',
    message: 'Weekly summary: 4 workouts completed. Keep it up!',
    time: '2 days ago',
    image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=100&q=80',
    accent: null,
    link: null,
  },
];

interface Notification {
  id: number;
  sender: string;
  message: string;
  time: string;
  image: string;
  accent: string | null;
  link: string | null;
}

// iOS-style swipeable notification card component
function NotificationCard({
  notification,
  onDismiss,
  index
}: {
  notification: Notification;
  onDismiss: (id: number) => void;
  index: number;
}) {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const messageRef = useRef<HTMLParagraphElement>(null);

  // Motion values for tracking drag
  const x = useMotionValue(0);

  // Dynamic width for the delete background
  const deleteWidth = useTransform(x, [0, -300], [0, 300]);

  // Opacity to prevent bleeding at rest. Hide quickly when returning.
  // [0, -5, -20] -> [0, 0, 1] ensures it's invisible at resting state
  const containerOpacity = useTransform(x, [0, -5, -20], [0, 0, 1]);

  // Icon scale for the "snap" effect
  // Dramatically pop at threshold to give feedback
  const deleteScale = useTransform(
    x,
    [-60, -DELETE_THRESHOLD, -DELETE_THRESHOLD - 40],
    [0.8, 1.2, 1.5]
  );

  // Subtle brightness shift to indicate active state
  const deleteFilter = useTransform(
    x,
    [-DELETE_THRESHOLD + 20, -DELETE_THRESHOLD - 20],
    ['brightness(1)', 'brightness(1.1)']
  );

  // Check if message is truncated
  useEffect(() => {
    if (messageRef.current) {
      const el = messageRef.current;
      setIsTruncated(el.scrollHeight > el.clientHeight);
    }
  }, [notification.message]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    // Only dismiss if swiped left past threshold
    if (info.offset.x < -DELETE_THRESHOLD || info.velocity.x < -500) {
      setIsDismissing(true);
      // Timeout matches the drag release, actual removal handled by parent
      onDismiss(notification.id);
    }
  };

  // Improved Interaction Logic:
  // 1. If truncated and NOT expanded -> Expand it (don't navigate yet)
  // 2. If fully expanded OR not truncated -> Navigate
  const handleCardClick = () => {
    if (isTruncated && !isExpanded) {
      setIsExpanded(true);
    } else if (notification.link) {
      navigate(notification.link);
    }
  };

  const toggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  // Determine accent color for keywords
  const getAccentColor = () => {
    switch (notification.accent) {
      case 'green': return TOKENS.accent.activeGreen;
      case 'red': return TOKENS.accent.softRed;
      case 'amber': return TOKENS.accent.warmAmber;
      default: return null;
    }
  };

  const accentColor = getAccentColor();

  const renderedMessage = useMemo(() => {
    return accentColor ? (
      <span>
        {notification.message.split(' ').map((word, i) => {
          const isAccentWord = ['confirmed', 'canceled', 'expires', 'reserved', 'available', 'completed'].some(
            kw => word.toLowerCase().includes(kw)
          );
          return (
            <span key={i} style={{ color: isAccentWord ? accentColor : undefined }}>
              {word}{' '}
            </span>
          );
        })}
      </span>
    ) : (
      notification.message
    );
  }, [notification.message, accentColor]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -50 }}
      animate={{
        opacity: isDismissing ? 0 : 1,
        x: 0,
        height: 'auto',
        marginBottom: 12
      }}
      exit={{
        opacity: 0,
        x: '-100%',
        height: 0,
        marginBottom: 0,
        // Slower, controlled exit animation - 0.9s for "gliding" feel
        transition: { duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }
      }}
      transition={{
        duration: 0.4,
        delay: index * 0.04,
        ease: [0.32, 0.72, 0, 1]
      }}
      className="relative w-full"
    >
      {/* Dynamic Delete Action Layer (Right Aligned) */}
      <motion.div
        className="absolute top-0 bottom-0 right-0 flex items-center justify-center overflow-hidden"
        style={{
          width: deleteWidth,
          opacity: containerOpacity,
          filter: deleteFilter,
          borderRadius: '20px',
          background: TOKENS.delete.background,
          border: `1px solid ${TOKENS.delete.border}`,
          zIndex: 0,
        }}
      >
        <motion.div style={{ scale: deleteScale }}>
          <Trash2
            className="w-6 h-6"
            style={{ color: '#FF453A' }}
          />
        </motion.div>
      </motion.div>

      {/* Card Content Layer (Front) */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.7, right: 0.05 }} // Lighter feel (0.7)
        onDragEnd={handleDragEnd}
        whileTap={{ scale: 0.99 }}
        style={{ x, zIndex: 10, willChange: 'transform' }} // Performance
        className="relative touch-pan-y cursor-grab active:cursor-grabbing group"
      >
        <motion.div
          layout // Animate layout changes (height)
          onClick={handleCardClick}
          className="p-4 flex flex-col gap-1 relative" // Changed to flex-col to stack content and chevron
          style={{
            borderRadius: '20px',
            // Darker background to match Memberships.tsx (0.85 opacity)
            background: 'rgba(20, 20, 20, 0.85)',
            border: `1px solid ${TOKENS.border.glass}`,
            backdropFilter: 'blur(24px)', // High blur is expensive, but requested. Optimized by will-change on parent.
            WebkitBackdropFilter: 'blur(24px)',
            boxShadow: '0 4px 24px -1px rgba(0, 0, 0, 0.25)',
          }}
          // Smooth spring animation for expansion to fix "clicky" feel
          transition={{
            layout: { type: "spring", stiffness: 300, damping: 30 }
          }}
        >
          {/* Main Content Row (Image + Text) */}
          <div className="flex gap-4 w-full">
            {/* Sender Image */}
            <div
              className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 relative"
              style={{
                border: '1px solid rgba(255, 255, 255, 0.1)',
                background: 'rgba(255,255,255,0.05)'
              }}
            >
              <img
                src={notification.image}
                alt={notification.sender}
                className="w-full h-full object-cover"
                style={{ filter: 'brightness(0.95)' }}
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              {/* Header row */}
              <div className="flex items-start justify-between mb-1">
                <div className="flex-1 min-w-0 pr-2">
                  <div className="flex items-center justify-between">
                    <h3
                      className="text-white truncate"
                      style={{ fontSize: '15px', fontWeight: 600, letterSpacing: '-0.01em' }}
                    >
                      {notification.sender}
                    </h3>
                    <span
                      className="text-white/40 flex-shrink-0 text-[12px] font-medium ml-2"
                    >
                      {notification.time}
                    </span>
                  </div>
                </div>
              </div>

              {/* Message Area */}
              <div className="relative pr-2">
                <motion.p
                  layout
                  ref={messageRef}
                  className="text-white/70 leading-relaxed"
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    display: '-webkit-box',
                    WebkitLineClamp: isExpanded ? 'unset' : 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden', // Always hidden to ensure clamp works cleanly
                  }}
                >
                  {renderedMessage}
                </motion.p>
              </div>
            </div>
          </div>

          {/* Chevron Expansion Control - Moves below content, centered globally */}
          {isTruncated && (
            <div
              className={`flex justify-center w-full transition-all duration-300 ${isExpanded ? 'mt-1' : '-mt-1'}`}
            // Using negative margin when collapsed to keep it tight, slightly more space when expanded if desired
            >
              <button
                onClick={toggleExpand}
                className="w-8 h-5 flex items-center justify-center rounded-full hover:bg-white/5 active:bg-white/10 transition-colors z-20"
                // Increased width slightly for touch target, kept height small
                style={{
                  background: 'transparent', // Transparent by default for "floating" look, or stick to pill style
                  marginTop: '0px'
                }}
              >
                {/* Pill style background if preferred, or just the icon. 
                     User said "izvadi dugme... i centriraj" implies the existing button style.
                     Let's keep the existing pill style but make it auto-centered. 
                 */}
                <div
                  className="flex items-center justify-center w-6 h-5 mt-2 rounded-full"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                  }}
                >
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-white/40" />
                  </motion.div>
                </div>
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [isClearing, setIsClearing] = useState(false);

  const handleDismiss = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleClearAll = () => {
    if (notifications.length === 0) return;
    setIsClearing(true);
    notifications.forEach((notification, index) => {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== notification.id));
        if (index === notifications.length - 1) {
          setIsClearing(false);
        }
      }, index * 50);
    });
  };

  return (
    <div
      className="relative min-h-screen w-full text-white font-sans"
      style={{ background: 'linear-gradient(to bottom, #050505, #0A0A0A)' }}
    >
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-white/[0.015] rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.025] mix-blend-overlay" />
      </div>

      {/* Fixed Header */}
      <div
        className="fixed top-0 left-0 right-0 z-50 pt-6 pb-4 px-6"
        style={{
          background: 'linear-gradient(to bottom, #050505 70%, transparent)',
        }}
      >
        <div className="flex items-center justify-between">
          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <ChevronLeft className="w-5 h-5 text-white/60" />
          </button>

          {/* Title - centered */}
          <h1
            className="absolute left-1/2 -translate-x-1/2 text-white tracking-tight"
            style={{ fontSize: '17px', fontWeight: 600 }}
          >
            Notifications
          </h1>

          {/* Clear All */}
          <button
            onClick={handleClearAll}
            disabled={notifications.length === 0 || isClearing}
            className="transition-opacity"
            style={{
              fontSize: '14px',
              fontWeight: 500,
              color: notifications.length > 0 && !isClearing
                ? 'rgba(255, 255, 255, 0.4)'
                : 'rgba(255, 255, 255, 0.15)',
            }}
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Notifications List - with padding for fixed header and bottom nav */}
      <div className="relative z-10 px-6 pt-24 pb-28">
        <AnimatePresence mode="popLayout">
          {notifications.length > 0 ? (
            notifications.map((notification, index) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onDismiss={handleDismiss}
                index={index}
              />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              className="flex flex-col items-center justify-center pt-20"
            >
              {/* Empty state */}
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <Bell className="w-8 h-8 text-white/15" />
              </div>
              <h2
                className="text-white/35 mb-2"
                style={{ fontSize: '17px', fontWeight: 600 }}
              >
                All Caught Up
              </h2>
              <p
                className="text-white/20 text-center max-w-[240px]"
                style={{ fontSize: '14px' }}
              >
                You have no new notifications. Check back later.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomNav />
    </div>
  );
}
