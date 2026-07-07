import { Heart, Footprints, Droplets, Flame, Trophy, Bell, Zap, CreditCard, Calendar, User, ChevronDown, Clock, MapPin, TrendingUp } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'motion/react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import barcodeImg from "figma:asset/7b874c8ba88fffe0d918078c409bf0066aa935e6.png";

// Theme tokens
const TOKENS = {
  accent: {
    lime: '#D4FF00',
    aqua: '#00E5FF',
    purple: '#B794F4',
    orange: '#FF9500',
    pink: '#FF2D55',
    ice: '#E8F4F8',
    red: '#FF3B30',
    teal: '#5AC8FA',
    gold: '#FFD700',
    activeGreen: '#00E676',
  },
  bg: {
    gradient: 'linear-gradient(to bottom, #050505, #0F0F0F)',
    card: 'linear-gradient(135deg, #1A1A1A, #0F0F0F)',
  },
  border: {
    glass: 'rgba(255, 255, 255, 0.1)',
  },
  radius: {
    card: '24px',
    button: '16px',
    widget: '22px',
  },
  spacing: {
    section: '24px',
    card: '16px',
  }
};

export default function Home() {
  const navigate = useNavigate();
  const [membershipExpanded, setMembershipExpanded] = useState(true);

  // Animated counter states
  const [steps, setSteps] = useState(0);
  const [calories, setCalories] = useState(0);
  const [heartRate, setHeartRate] = useState(0);
  const [streak, setStreak] = useState(0);
  const [progress, setProgress] = useState(0);

  // Animate on mount
  useEffect(() => {
    // Steps counter
    const stepsInterval = setInterval(() => {
      setSteps(prev => {
        if (prev >= 8432) {
          clearInterval(stepsInterval);
          return 8432;
        }
        return Math.min(prev + 150, 8432);
      });
    }, 20);

    // Calories counter
    const caloriesInterval = setInterval(() => {
      setCalories(prev => {
        if (prev >= 1842) {
          clearInterval(caloriesInterval);
          return 1842;
        }
        return Math.min(prev + 35, 1842);
      });
    }, 20);

    // Heart rate counter
    const heartInterval = setInterval(() => {
      setHeartRate(prev => {
        if (prev >= 72) {
          clearInterval(heartInterval);
          return 72;
        }
        return Math.min(prev + 2, 72);
      });
    }, 20);

    // Streak counter
    const streakInterval = setInterval(() => {
      setStreak(prev => {
        if (prev >= 12) {
          clearInterval(streakInterval);
          return 12;
        }
        return prev + 1;
      });
    }, 50);

    // Progress counter
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 84) {
          clearInterval(progressInterval);
          return 84;
        }
        return Math.min(prev + 2, 84);
      });
    }, 20);

    return () => {
      clearInterval(stepsInterval);
      clearInterval(caloriesInterval);
      clearInterval(heartInterval);
      clearInterval(streakInterval);
      clearInterval(progressInterval);
    };
  }, []);

  // Calculate progress ring offset
  const circumference = 175.93;
  const progressOffset = circumference - (progress / 100) * circumference;

  return (
    <>
      {/* Background */}
      <div className="fixed inset-0" style={{ background: TOKENS.bg.gradient, zIndex: 0 }}>
        {/* Subtle ambient glow */}
        <div
          className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[380px] h-[380px] rounded-full opacity-[0.015] blur-[110px] pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${TOKENS.accent.activeGreen}, transparent 70%)`,
          }}
        ></div>
      </div>

      {/* Scrollable Content */}
      <div className="relative z-10 pb-[100px]">
        <div className="px-6 pt-3 pb-[140px]">

          {/* Welcome Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-white/35 text-[13px] mb-0.5">Welcome back</p>
                <h1 className="text-white text-[22px] tracking-tight leading-none" style={{ fontWeight: 700 }}>
                  Hello, Marko!
                </h1>
              </div>
            </div>

            {/* Notification - glossy button */}
            <button
              onClick={() => navigate('/notifications')}
              className="w-10 h-10 rounded-full flex items-center justify-center relative"
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: `1px solid ${TOKENS.border.glass}`,
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
              }}
            >
              <Bell className="w-[18px] h-[18px] text-white/50" strokeWidth={2} />
              <div className="absolute top-[7px] right-[7px] w-[6px] h-[6px] rounded-full" style={{ background: TOKENS.accent.red }}></div>
            </button>
          </div>

          {/* Collapsible Membership Card */}
          <motion.button
            onClick={() => setMembershipExpanded(!membershipExpanded)}
            className="w-full mb-5 p-5 relative overflow-hidden text-left"
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            style={{
              borderRadius: TOKENS.radius.widget,
              background: 'rgba(255, 255, 255, 0.04)',
              border: `1px solid ${TOKENS.border.glass}`,
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {/* Always visible header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-[16px] h-[16px]" style={{ color: TOKENS.accent.activeGreen }} strokeWidth={2} />
                <div>
                  <p className="text-white/30 text-[11px] mb-0.5">Member ID</p>
                  <p className="text-white text-[14px] tracking-wide" style={{ fontWeight: 600 }}>FT-2024-8472</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Status badge */}
                <div
                  className="px-2.5 py-1.5 rounded-full flex items-center"
                  style={{
                    background: `${TOKENS.accent.activeGreen}18`,
                    border: `1px solid ${TOKENS.accent.activeGreen}30`,
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                  }}
                >
                  <span className="text-[11px] leading-none" style={{ fontWeight: 700, letterSpacing: '0.3px', color: TOKENS.accent.activeGreen }}>ACTIVE</span>
                </div>
                
                {/* Chevron indicator */}
                <motion.div
                  animate={{ rotate: membershipExpanded ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-5 h-5 text-white/30" strokeWidth={2} />
                </motion.div>
              </div>
            </div>

            {/* Expandable barcode section */}
            <motion.div
              initial={false}
              animate={{
                height: membershipExpanded ? 'auto' : 0,
                opacity: membershipExpanded ? 1 : 0,
              }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                
                {/* Gym Info - Inside membership card */}
                <div className="mb-4 flex items-center justify-between px-1">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-white/30" strokeWidth={3} />
                    <p className="text-white/45 text-[12px]" style={{ fontWeight: 500 }}>Open until 10:00 PM</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-white/30" strokeWidth={3} />
                    <p className="text-white/45 text-[12px]" style={{ fontWeight: 500 }}>Downtown</p>
                  </div>
                </div>

                {/* Barcode */}
                <div
                  className="w-full px-4 py-3 flex items-center justify-center mb-3"
                  style={{
                    borderRadius: '12px',
                    background: 'white',
                  }}
                >
                  <img
                    src={barcodeImg}
                    alt="Membership Barcode"
                    className="w-full h-24 object-contain"
                  />
                </div>
                <p className="text-white/25 text-[11px] text-center">Scan at check-in kiosk</p>
              </div>
            </motion.div>
          </motion.button>

          {/* Today's Activity */}
          <div className="mb-6">
            <h2 className="text-white text-[17px] tracking-tight mb-4" style={{ fontWeight: 700 }}>Today's Activity</h2>

            <div className="space-y-3">
              {/* Steps - Full-width row layout */}
              <div
                className="p-5 relative overflow-hidden"
                style={{
                  borderRadius: TOKENS.radius.widget,
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: `1px solid ${TOKENS.border.glass}`,
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Footprints className="w-[16px] h-[16px]" style={{ color: TOKENS.accent.activeGreen }} strokeWidth={2} />
                      <p className="text-white/50 text-[11px]" style={{ fontWeight: 500 }}>Steps</p>
                    </div>
                    <p className="text-white text-[28px] leading-none mb-1" style={{ fontWeight: 700 }}>
                      {steps.toLocaleString()}
                    </p>
                    <p className="text-white/25 text-[10px]">of 10,000 goal</p>
                  </div>

                  {/* Progress ring */}
                  <div className="relative">
                    <svg width="64" height="64" viewBox="0 0 64 64" className="transform -rotate-90">
                      <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="5" />
                      <motion.circle
                        cx="32"
                        cy="32"
                        r="28"
                        fill="none"
                        stroke={TOKENS.accent.activeGreen}
                        strokeWidth="5"
                        strokeDasharray={175.93}
                        strokeDashoffset={progressOffset}
                        strokeLinecap="round"
                        style={{ filter: `drop-shadow(0 0 6px ${TOKENS.accent.activeGreen}50)` }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <motion.span 
                        className="text-[15px]" 
                        style={{ fontWeight: 700, color: TOKENS.accent.activeGreen }}
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 0.5, delay: 0.8 }}
                      >
                        {progress}%
                      </motion.span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Calories and Heart Rate - Side by side */}
              <div className="grid grid-cols-2 gap-3">
                {/* Calories */}
                <div
                  className="p-4 relative overflow-hidden"
                  style={{
                    borderRadius: TOKENS.radius.widget,
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: `1px solid ${TOKENS.border.glass}`,
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Flame className="w-[16px] h-[16px]" style={{ color: TOKENS.accent.orange }} strokeWidth={2} />
                    <p className="text-white/50 text-[11px]" style={{ fontWeight: 500 }}>Calories</p>
                  </div>
                  <p className="text-[24px] mb-1" style={{ fontWeight: 700, color: TOKENS.accent.orange }}>
                    {calories.toLocaleString()}
                  </p>
                  <p className="text-white/25 text-[10px]">kcal burned</p>
                </div>

                {/* Heart Rate */}
                <div
                  className="p-4 relative overflow-hidden"
                  style={{
                    borderRadius: TOKENS.radius.widget,
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: `1px solid ${TOKENS.border.glass}`,
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Heart className="w-[16px] h-[16px]" style={{ color: TOKENS.accent.pink }} strokeWidth={2} fill={TOKENS.accent.pink} />
                    </motion.div>
                    <p className="text-white/50 text-[11px]" style={{ fontWeight: 500 }}>Heart Rate</p>
                  </div>
                  <p className="text-white text-[24px] mb-2" style={{ fontWeight: 700 }}>
                    {heartRate}<span className="text-[13px] text-white/35 ml-1">bpm</span>
                  </p>

                  {/* Mini chart */}
                  <div className="flex items-end gap-[3px] h-5">
                    {[40, 52, 48, 60, 56, 64, 51, 58, 68, 66, 70, 68].map((height, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t-[2px]"
                        style={{
                          height: `${height}%`,
                          background: i >= 8 ? TOKENS.accent.pink : `${TOKENS.accent.pink}30`,
                        }}
                      ></div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Workout Streak - Compact elegant design */}
              <div
                className="p-4 relative overflow-hidden"
                style={{
                  borderRadius: TOKENS.radius.widget,
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: `1px solid ${TOKENS.border.glass}`,
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4)',
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Trophy className="w-[16px] h-[16px]" style={{ color: TOKENS.accent.gold }} strokeWidth={2} />
                  <p className="text-white/50 text-[11px]" style={{ fontWeight: 500 }}>Streak</p>
                </div>
                
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <Flame className="w-5 h-5" style={{ color: TOKENS.accent.gold }} strokeWidth={2} fill={TOKENS.accent.gold} />
                      <p className="text-[24px] leading-none" style={{ fontWeight: 700, color: TOKENS.accent.gold }}>{streak}</p>
                    </div>
                    <p className="text-white/25 text-[11px]">days</p>
                  </div>
                  
                  {/* Week progress percentage */}
                  <div 
                    className="px-2.5 py-1.5 rounded-lg"
                    style={{
                      background: `${TOKENS.accent.gold}12`,
                      border: `1px solid ${TOKENS.accent.gold}25`,
                    }}
                  >
                    <p className="text-[11px] leading-none" style={{ fontWeight: 600, color: TOKENS.accent.gold }}>6/7 this week</p>
                  </div>
                </div>

                {/* Weekly mini bars */}
                <div className="flex items-center gap-1">
                  {[1, 1, 1, 1, 1, 1, 0].map((active, i) => (
                    <motion.div
                      key={i}
                      className="flex-1 h-[3px] rounded-full"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.4, delay: 0.6 + i * 0.05, ease: [0.4, 0, 0.2, 1] }}
                      style={{
                        background: active 
                          ? TOKENS.accent.gold
                          : 'rgba(255, 255, 255, 0.06)',
                        boxShadow: active ? `0 0 4px ${TOKENS.accent.gold}50` : 'none',
                        transformOrigin: 'left',
                      }}
                    ></motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Next Training Preview - Moved below Today's Activity */}
          <div className="mb-6">
            <h2 className="text-white text-[17px] tracking-tight mb-4" style={{ fontWeight: 700 }}>Next Training</h2>
            
            <div
              className="p-5 relative overflow-hidden"
              style={{
                borderRadius: TOKENS.radius.widget,
                background: 'rgba(255, 255, 255, 0.04)',
                border: `1px solid ${TOKENS.border.glass}`,
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4)',
              }}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <p className="text-white/40 text-[11px]" style={{ letterSpacing: '0.5px' }}>NEXT TRAINING</p>
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: TOKENS.accent.activeGreen }}></div>
                      <span className="text-[10px]" style={{ fontWeight: 600, color: TOKENS.accent.activeGreen }}>Reserved</span>
                    </div>
                  </div>
                  <h3 className="text-white text-[18px] leading-tight mb-1" style={{ fontWeight: 700 }}>
                    HIIT Training
                  </h3>
                  <p className="text-white/50 text-[13px]">with Sarah Chen</p>
                </div>
                <div 
                  className="px-3 py-2 rounded-full flex items-center"
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                  }}
                >
                  <span className="text-[12px] leading-none" style={{ fontWeight: 600, color: 'rgba(255, 255, 255, 0.7)' }}>
                    2:30 PM
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 pt-3" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-white/30" strokeWidth={2} />
                  <span className="text-white/40 text-[12px]" style={{ fontWeight: 500 }}>Today, 45 min</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-white/30" strokeWidth={2} />
                  <span className="text-white/40 text-[12px]" style={{ fontWeight: 500 }}>12 joined</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNav />
    </>
  );
}