import { BottomNav } from './components/BottomNav';
import { useNavigate } from 'react-router';
import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, User, Check, X, Clock, Plus } from 'lucide-react';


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
    softGreen: '#34C759',
    softOrange: '#FF9F0A',
    softRed: '#FF453A',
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
};

// Mock Data Pools
const CLASS_NAMES = ['Yoga Flow', 'HIIT Blast', 'Power Lift', 'Cardio Box', 'Pilates', 'Spinning', 'CrossFit', 'Zumba', 'Body Pump', 'Meditation'];
const TRAINERS = ['Sarah K.', 'Mike T.', 'Alex R.', 'Emma W.', 'John D.', 'Lisa M.', 'David B.', 'Anna S.'];
const IMAGES = [
  'https://images.unsplash.com/photo-1717839339049-2aba90aaabc1?w=800&q=80',
  'https://images.unsplash.com/photo-1662386392754-c0fe8e9dc7af?w=800&q=80',
  'https://images.unsplash.com/photo-1653927956711-f2222a45e040?w=800&q=80',
  'https://images.unsplash.com/photo-1651707999616-be901bcc97fd?w=800&q=80',
  'https://images.unsplash.com/photo-1715780463401-b9ef0567943e?w=800&q=80',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80',
  'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&q=80',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80',
];

// Generate 30 days starting from TODAY
const generateDays = () => {
  const days = [];
  const today = new Date();

  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      date: d.getDate().toString(),
      fullDate: d.toISOString().split('T')[0],
      month: d.getMonth(),
      year: d.getFullYear(),
      monthLabel: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    });
  }
  return days;
};

// Deterministic random class generator
const getClassesForDate = (dateStr: string) => {
  // Simple hash function for seed
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash) + dateStr.charCodeAt(i);
    hash |= 0;
  }
  const seed = Math.abs(hash);

  // Number of classes: 3 to 6
  const count = 3 + (seed % 4);

  const classes = [];
  const times = ['07:00', '08:30', '09:00', '10:00', '12:00', '14:00', '16:30', '17:00', '18:30', '19:00'];

  for (let i = 0; i < count; i++) {
    const idx = (seed + i) % CLASS_NAMES.length;
    const trainerIdx = (seed + i * 2) % TRAINERS.length;
    const imgIdx = (seed + i * 3) % IMAGES.length;
    const timeIdx = (seed + i * 1.5) % times.length; // Use simplified math for index

    // Status logic
    const statusRoll = (seed + i) % 10;
    let status = 'Available';
    if (statusRoll > 8) status = 'Full';
    else if (statusRoll > 6) status = 'Reserved';

    classes.push({
      id: `${dateStr}-${i}`,
      name: CLASS_NAMES[idx],
      trainer: TRAINERS[trainerIdx],
      time: times[Math.floor(timeIdx)], // Ensure integer index
      duration: '60 min',
      status: status,
      image: IMAGES[imgIdx],
      capacity: status === 'Full' ? '12/12' : `${(seed + i) % 8 + 2}/15`
    });
  }
  return classes.sort((a, b) => a.time.localeCompare(b.time));
}

export default function Classes() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [classStates, setClassStates] = useState<{ [key: string]: string }>({});

  const scrollRef = useRef<HTMLDivElement>(null);

  const days = generateDays();
  const classes = getClassesForDate(selectedDate);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Scroll 7 days (7 * (60px item + 12px gap) = 504px)
  const scrollByAmount = (amount: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(Math.ceil(scrollLeft + clientWidth) < scrollWidth);
    }
  };

  // Check scroll definition on mount and resize
  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const getMonthLabel = () => {
    // Find visibly centered item or just use selected date's month for simplicity
    // Or allow it to update based on scroll. For now, let's use the first day's month or selected date
    const selected = days.find(d => d.fullDate === selectedDate);
    return selected ? selected.monthLabel : days[0].monthLabel;
  };

  const handleQuickAction = (classId: string, action: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setClassStates(prev => ({
      ...prev,
      [classId]: action === 'cancel' ? 'Available' : action === 'attend' ? 'Reserved' : prev[classId],
    }));
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050505] text-white font-sans selection:bg-[#00E676]/30 pb-28">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-[-20%] w-[400px] h-[400px] bg-white/[0.02] rounded-full blur-[100px]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 pt-6 px-6">

        {/* Header with Plus Icon */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight leading-none mb-1">Classes</h1>
          </div>
        </div>

        {/* Date Selector - Continuous Horizontal Scroll */}
        <div className="mb-6 -mx-6">
          {/* Week Navigation Indicator with Month */}
          <div className="px-6 mb-3 flex items-center justify-between">
            <div>
              <h2
                className="uppercase tracking-wider"
                style={{
                  fontSize: '11px',
                  fontWeight: 500,
                  color: 'rgba(255, 255, 255, 0.4)',
                }}
              >
                Schedule
              </h2>
              <p
                style={{
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'rgba(255, 255, 255, 0.3)',
                  marginTop: '2px',
                }}
              >
                {getMonthLabel()}
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={() => scrollByAmount(-504)}
                disabled={!canScrollLeft}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${!canScrollLeft ? 'opacity-30 cursor-not-allowed' : 'active:scale-95'
                  }`}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <ChevronRight size={14} className="rotate-180 text-white/60" />
              </button>
              <button
                onClick={() => scrollByAmount(504)}
                disabled={!canScrollRight}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${!canScrollRight ? 'opacity-30 cursor-not-allowed' : 'active:scale-95'
                  }`}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <ChevronRight size={14} className="text-white/60" />
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Days */}
          <div
            ref={scrollRef}
            onScroll={checkScroll}
            className="px-6 py-3"
            style={{
              overflowX: 'auto',
              overflowY: 'visible',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              scrollBehavior: 'smooth'
            }}
          >
            <style>{`.px-6::-webkit-scrollbar { display: none; }`}</style>
            <div className="flex gap-3 min-w-max">
              {days.map((d, i) => {
                const isSelected = selectedDate === d.fullDate;

                return (
                  <button
                    key={i}
                    onClick={() => setSelectedDate(d.fullDate)}
                    className="relative flex flex-col items-center justify-center transition-all duration-300"
                    style={{
                      width: '60px',
                      height: '80px',
                      borderRadius: '24px',
                      // Samo selektovani dan je zelenkast
                      background: isSelected
                        ? 'rgba(0, 230, 118, 0.12)'
                        : 'rgba(255, 255, 255, 0.03)',
                      border: isSelected
                        ? '1px solid rgba(0, 230, 118, 0.25)'
                        : '1px solid rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      opacity: isSelected ? 1 : 0.75,
                      transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                    }}
                  >
                    {/* Day Label */}
                    <span
                      className="uppercase tracking-wider mb-2"
                      style={{
                        fontSize: '10px',
                        fontWeight: 500,
                        color: isSelected
                          ? 'rgba(0, 230, 118, 0.9)'
                          : 'rgba(255, 255, 255, 0.4)',
                      }}
                    >
                      {d.day}
                    </span>

                    {/* Date */}
                    <span
                      className="tracking-tight leading-none"
                      style={{
                        fontSize: '22px',
                        fontWeight: 600,
                        color: isSelected
                          ? TOKENS.accent.activeGreen
                          : 'rgba(255, 255, 255, 0.6)',
                      }}
                    >
                      {d.date}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>


        {/* Classes List - Refined with Corner Badges */}
        <div className="flex flex-col gap-3 pb-6">
          {classes.length === 0 ? (
            <div className="py-12 text-center text-white/40">No classes scheduled.</div>
          ) : (
            classes.map((cls, index) => {
              const currentStatus = classStates[cls.id] || cls.status;
              const isReserved = currentStatus === 'Reserved';
              const isFull = currentStatus === 'Full';
              const isAvailable = currentStatus === 'Available';

              return (
                <motion.div
                  key={cls.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: index * 0.06,
                    ease: "easeOut"
                  }}
                  whileTap={{ scale: 0.97 }}
                  className="group relative w-full rounded-[22px] cursor-pointer"
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    padding: '14px',
                  }}
                  onClick={() => navigate(`/classes/${cls.id}`)}
                >
                  {/* FULL State Overlay - Subdued Look */}
                  {isFull && (
                    <div
                      className="absolute inset-0 rounded-[22px] pointer-events-none z-[5]"
                      style={{
                        background: 'rgba(0, 0, 0, 0.25)',
                        backdropFilter: 'blur(0.5px)',
                        WebkitBackdropFilter: 'blur(0.5px)',
                      }}
                    />
                  )}

                  {/* Interactive Hover State - Subtle Glass Highlight */}
                  <div
                    className="absolute inset-0 rounded-[22px] pointer-events-none opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-200 z-[3]"
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                    }}
                  />

                  {/* Main Content Row */}
                  <div
                    className="flex items-center gap-4 relative z-10"
                    style={{
                      marginBottom: isFull ? '0' : '20px',
                    }}
                  >
                    {/* Thumbnail - Larger & Vertically Centered */}
                    <div
                      className="relative w-16 h-16 rounded-[18px] overflow-hidden flex-shrink-0"
                      style={{
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.06)',
                      }}
                    >
                      <img
                        src={cls.image}
                        alt={cls.name}
                        className="w-full h-full object-cover"
                        style={{
                          filter: 'brightness(0.85) saturate(0.9)',
                        }}
                      />
                    </div>

                    {/* Info Column with Badge */}
                    <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                      {/* Title Row with Right-Aligned Badge */}
                      <div className="flex items-center justify-between gap-3 mb-0.5">
                        <h3
                          className="text-white truncate"
                          style={{
                            fontSize: '16px',
                            fontWeight: 600,
                            lineHeight: '1.3',
                          }}
                        >
                          {cls.name}
                        </h3>

                        {/* Right-Aligned Status Badge */}
                        <div className="flex-shrink-0 relative z-20">
                          {isReserved && (
                            <div
                              className="px-3 py-1 rounded-full flex items-center justify-center"
                              style={{
                                background: 'rgba(52, 199, 89, 0.1)',
                                border: '1px solid rgba(52, 199, 89, 0.15)',
                              }}
                            >
                              <span
                                style={{
                                  fontSize: '9px',
                                  fontWeight: 600,
                                  color: TOKENS.accent.softGreen,
                                  letterSpacing: '0.4px',
                                  textTransform: 'uppercase',
                                  lineHeight: '1',
                                }}
                              >
                                Attending
                              </span>
                            </div>
                          )}

                          {isFull && (
                            <div
                              className="px-3 py-1 rounded-full flex items-center justify-center"
                              style={{
                                background: 'rgba(255, 69, 58, 0.12)',
                                border: '1px solid rgba(255, 69, 58, 0.2)',
                              }}
                            >
                              <span
                                style={{
                                  fontSize: '9px',
                                  fontWeight: 600,
                                  color: TOKENS.accent.softRed,
                                  letterSpacing: '0.4px',
                                  textTransform: 'uppercase',
                                  lineHeight: '1',
                                }}
                              >
                                Full
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Trainer */}
                      <div
                        className="flex items-center gap-1.5"
                        style={{
                          fontSize: '12px',
                          color: 'rgba(255, 255, 255, 0.5)',
                        }}
                      >
                        <User size={10} style={{ opacity: 0.6 }} />
                        <span>{cls.trainer}</span>
                      </div>

                      {/* Time & Duration - Increased readability */}
                      <div
                        className="flex items-center gap-2 mt-0.5"
                        style={{
                          fontSize: '12px',
                          fontWeight: 500,
                          color: 'rgba(255, 255, 255, 0.4)',
                        }}
                      >
                        <div className="flex items-center gap-1">
                          <Clock size={10} />
                          <span>{cls.time}</span>
                        </div>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <span>{cls.duration}</span>
                      </div>
                    </div>

                    {/* Chevron Affordance - Subtle but Clear */}
                    <div
                      className="flex-shrink-0 relative z-10 transition-all duration-200"
                      style={{
                        opacity: 0.2,
                        transform: 'translateX(0px)',
                      }}
                    >
                      <ChevronRight
                        size={16}
                        className="text-white group-hover:translate-x-0.5 transition-transform duration-200"
                        style={{
                          opacity: 0.6,
                        }}
                      />
                    </div>
                  </div>

                  {/* Action Buttons - Only for Available/Reserved States */}
                  {!isFull && (
                    <div
                      className="flex items-center relative z-10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isAvailable && (
                        <motion.button
                          onClick={(e) => handleQuickAction(cls.id, 'attend', e)}
                          className="w-full flex items-center justify-center gap-1 px-3 py-1.5 rounded-[12px]"
                          whileTap={{ scale: 0.95 }}
                          transition={{ duration: 0.1, ease: "easeOut" }}
                          style={{
                            background: 'rgba(0, 230, 118, 0.06)',
                            border: '1px solid rgba(0, 230, 118, 0.15)',
                          }}
                        >
                          <Check size={12} style={{ color: TOKENS.accent.activeGreen, opacity: 0.9 }} />
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: 600,
                              color: TOKENS.accent.activeGreen,
                            }}
                          >
                            Attend
                          </span>
                        </motion.button>
                      )}

                      {isReserved && (
                        <motion.button
                          onClick={(e) => handleQuickAction(cls.id, 'cancel', e)}
                          className="w-full flex items-center justify-center gap-1 px-3 py-1.5 rounded-[12px]"
                          whileTap={{ scale: 0.95 }}
                          transition={{ duration: 0.1, ease: "easeOut" }}
                          style={{
                            background: 'rgba(255, 69, 58, 0.05)',
                            border: '1px solid rgba(255, 69, 58, 0.12)',
                          }}
                        >
                          <X size={12} style={{ color: TOKENS.accent.softRed, opacity: 0.9 }} />
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: 600,
                              color: TOKENS.accent.softRed,
                            }}
                          >
                            Cancel
                          </span>
                        </motion.button>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </div>

      </div>

      <BottomNav />
    </div>
  );
}