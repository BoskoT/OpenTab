import { Plus, Calendar, ChevronRight, X, CreditCard, Check, ChevronDown } from "lucide-react";
import { BottomNav } from "./components/BottomNav";
import { useNavigate } from "react-router";
import { motion, AnimatePresence, useDragControls } from "motion/react";
import { useState, useEffect, useRef } from "react";
import { MOTION } from "./constants/motion";
import { useNotifications } from "./hooks/useNotifications";

// Theme tokens - aligned with Shop & Home
const TOKENS = {
  accent: {
    activeGreen: '#00E676',
    warmGold: '#FFB340',
    coolBlue: '#5AC8FA',
    neutralWhite: 'rgba(255, 255, 255, 0.65)',
    neutralGray: 'rgba(255, 255, 255, 0.4)',
    neutralDim: 'rgba(255, 255, 255, 0.25)',
    softRed: '#FF453A',
    warmAmber: '#FFB340',
    coolCyan: '#5AC8FA',
  },
  bg: {
    gradient: 'linear-gradient(to bottom, #050505, #0F0F0F)',
    card: 'linear-gradient(135deg, #1A1A1A, #0F0F0F)',
  },
  border: {
    glass: 'rgba(255, 255, 255, 0.1)',
    glassSubtle: 'rgba(255, 255, 255, 0.06)',
  },
  radius: {
    card: '24px',
    button: '16px',
    widget: '22px',
  },
};

// Type for membership
type Membership = {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  period: string;
  validUntil: string;
  image: string;
  isPrimary?: boolean;
  features?: string[];
};

// Active memberships (example with multiple)
const ACTIVE_MEMBERSHIPS: Membership[] = [
  {
    id: 'yoga-monthly',
    name: 'Yoga Monthly',
    subtitle: 'Unlimited yoga classes',
    price: '4.200',
    period: 'mesec',
    validUntil: 'Feb 5, 2026',
    image: 'https://images.unsplash.com/photo-1588286840104-8957b019727f?w=800&q=80',
    isPrimary: false,
    features: ['Unlimited yoga classes', 'Meditacija sesije', 'Yoga mat included', 'Sauna pristup'],
  },
  {
    id: 'sauna-pass',
    name: 'Sauna & Spa',
    subtitle: 'Wellness access',
    price: '2.800',
    period: 'mesec',
    validUntil: 'Jan 28, 2026',
    image: 'https://images.unsplash.com/photo-1583416750470-965b2707b355?w=800&q=80',
    isPrimary: false,
    features: ['Sauna access', 'Steam room', 'Relax zone', 'Premium towels'],
  },
];

// Available memberships for purchase
const AVAILABLE_MEMBERSHIPS: Membership[] = [
  {
    id: 'starter',
    name: 'Starter',
    subtitle: 'Perfect for beginners',
    price: '3.500',
    period: 'mesec',
    validUntil: '',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80',
    features: ['Pristup teretani', 'Garderober i tuš', 'WiFi zona', 'Besplatno parkiranje'],
  },
  {
    id: 'premium',
    name: 'Premium',
    subtitle: 'Najpopularniji izbor',
    price: '5.500',
    period: 'mesec',
    validUntil: '',
    image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&q=80',
    features: ['Pristup teretani', 'Svi grupni treninzi', 'Sauna i parno kupatilo', 'Besplatno parkiranje', 'WiFi zona', 'Mobilna aplikacija'],
  },
  {
    id: 'elite',
    name: 'Elite',
    subtitle: 'Kompletno iskustvo',
    price: '8.900',
    period: 'mesec',
    validUntil: '',
    image: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&q=80',
    features: ['Sve iz Premium paketa', 'Lični trener (2x mesečno)', 'Spa i masaža', 'Nutritionist konsultacije', 'Prioritet rezervacija', 'Unlimited gostovanja'],
  },
  {
    id: 'yoga',
    name: 'Yoga Monthly',
    subtitle: 'Unlimited yoga',
    price: '4.200',
    period: 'mesec',
    validUntil: '',
    image: 'https://images.unsplash.com/photo-1588286840104-8957b019727f?w=800&q=80',
    features: ['Unlimited yoga', 'Meditacija sesije', 'Yoga mat included', 'Sauna pristup'],
  },
  {
    id: 'crossfit',
    name: 'CrossFit Monthly',
    subtitle: 'Unlimited WODs',
    price: '6.500',
    period: 'mesec',
    validUntil: '',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80',
    features: ['Unlimited CrossFit', 'Svi grupni treninzi', 'Sauna pristup', 'Nutrition guide'],
  },
  {
    id: 'swimming',
    name: 'Swimming Monthly',
    subtitle: 'Bazen & Spa',
    price: '7.200',
    period: 'mesec',
    validUntil: '',
    image: 'https://images.unsplash.com/photo-1576610616656-d3aa5d1f4534?w=800&q=80',
    features: ['Unlimited bazen', 'Sauna & Spa', 'Garderober i tuš', 'Plaža oprema'],
  },
];

// Light detail hints for plan cards
const PLAN_HINTS: Record<string, string> = {
  'starter': 'Gym access',
  'premium': 'Gym + Classes',
  'elite': 'Full access + Personal training',
  'yoga': 'Unlimited yoga classes',
  'crossfit': 'Unlimited CrossFit',
  'swimming': 'Pool + Spa access',
};

export default function Memberships() {
  const navigate = useNavigate();
  const { showNotification } = useNotifications();
  const [showBuyMembership, setShowBuyMembership] = useState(false);
  const [selectedMembership, setSelectedMembership] = useState<Membership | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const dragControls = useDragControls(); // For details sheet
  const buyMembershipDragControls = useDragControls(); // For buy membership sheet
  const checkoutDragControls = useDragControls(); // For checkout modal

  // Lock background scroll when popup is open
  useEffect(() => {
    if (showDetails || isCheckoutOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [showDetails, isCheckoutOpen]);

  // Track scroll position for arrow indicator
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    setScrollY(target.scrollTop);
  };

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  const handlePurchaseMembership = () => {
    if (!selectedMembership) return;

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsCheckoutOpen(false);
      setShowDetails(false);
      setShowBuyMembership(false);
      
      const membershipName = selectedMembership.name;
      setSelectedMembership(null);
      
      // Show Apple-style notification
      showNotification(
        'Fitness Titan', 
        `${membershipName} membership activated successfully`, 
        'membership',
        4500
      );
    }, 1500);
  };

  // Check if selected membership is active
  const isActiveMembership = (membership: Membership | null) => {
    if (!membership) return false;
    return ACTIVE_MEMBERSHIPS.some(active => active.id === membership.id);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050505] text-white font-sans selection:bg-[#00E676]/30 pb-24">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-white/[0.02] to-transparent" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.02] mix-blend-overlay" />
      </div>

      {/* Main Content */}
      <main className="relative flex-1 overflow-y-auto overflow-x-hidden z-10" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <style>{`::-webkit-scrollbar { display: none; }`}</style>

        <div className="px-6 pt-4 pb-[120px]">

          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-white text-[32px] tracking-tight leading-none mb-1.5" style={{ fontWeight: 700 }}>
                Članarine
              </h1>
              <p className="text-white/50 text-[15px]">Aktivne i istorija</p>
            </div>

            <button
              className="w-11 h-11 rounded-full flex items-center justify-center relative"
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: `1px solid ${TOKENS.border.glass}`,
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
              }}
              onClick={() => setShowBuyMembership(true)}
            >
              <Plus className="text-white/90" size={20} strokeWidth={2} />
            </button>
          </div>

          {/* Section 1: Active Memberships */}
          <section className="mb-8">
            {/* Label */}
            {ACTIVE_MEMBERSHIPS.length > 0 && (
              <h2 className="text-[13px] font-medium text-white/40 uppercase tracking-wider mb-4 px-1">
                Aktivne članarine
              </h2>
            )}

            {/* Active Memberships - Horizontal Row */}
            {ACTIVE_MEMBERSHIPS.length > 0 && (
              <div
                className="overflow-x-auto -mx-6"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  WebkitOverflowScrolling: 'touch',
                }}
              >
                <style>{`.overflow-x-auto::-webkit-scrollbar { display: none; }`}</style>
                <div className="flex gap-3 pl-6">
                  {ACTIVE_MEMBERSHIPS.map((membership) => (
                    <button
                      key={membership.id}
                      onClick={() => {
                        setSelectedMembership(membership);
                        setShowDetails(true);
                      }}
                      className="relative overflow-hidden flex-shrink-0"
                      style={{
                        width: '300px',
                        borderRadius: '26px',
                      }}
                    >
                      {/* Image background */}
                      <div className="absolute inset-0 z-0">
                        <img
                          src={membership.image}
                          alt={membership.name}
                          className="w-full h-full object-cover"
                          style={{ filter: 'blur(0.5px)' }}
                        />
                        <div className="absolute inset-0" style={{ background: 'rgba(0, 0, 0, 0.48)' }} />
                        <div className="absolute inset-0" style={{ background: 'rgba(18, 18, 18, 0.20)' }} />
                        <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, transparent 40%)' }} />
                        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 45%, rgba(5, 5, 5, 0.70) 90%)' }} />
                      </div>

                      {/* Border */}
                      <div className="absolute inset-0 pointer-events-none z-20" style={{ border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '26px' }} />

                      {/* Content */}
                      <div className="relative z-10 p-6 flex flex-col min-h-[220px] justify-between">
                        <div>
                          <h3 className="text-white tracking-tight leading-none mb-1.5 text-left" style={{ fontSize: '24px', fontWeight: 700 }}>
                            {membership.name}
                          </h3>
                          <p className="text-white/60 text-[14px] text-left">{membership.subtitle}</p>
                        </div>

                        <div>
                          <div className="h-[0.5px] w-full mb-3" style={{ background: 'rgba(255, 255, 255, 0.12)' }} />
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full" style={{ background: TOKENS.accent.activeGreen }} />
                              <span className="text-[13px]" style={{ fontWeight: 600, color: TOKENS.accent.activeGreen }}>Active</span>
                            </div>
                            <span className="text-white/70 text-[13px]">Until {membership.validUntil}</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                  <div className="w-3 flex-shrink-0" />
                </div>
              </div>
            )}
          </section>

          {/* Section 2: History - Clear Separation */}
          <section>
            <h2 className="text-[13px] font-medium text-white/40 uppercase tracking-wider mb-4 px-1">
              Istorija članarina
            </h2>

            {/* Compact vertical list - archival feel */}
            <div className="flex flex-col gap-2.5">
              {[
                { name: 'Standard Monthly', period: 'Mesečna', price: '3.500 RSD', date: 'Dec 01 - Jan 01, 2025' },
                { name: 'Basic Weekly', period: 'Nedeljna', price: '1.200 RSD', date: 'Nov 20 - Nov 27, 2024' },
                { name: 'Standard Monthly', period: 'Mesečna', price: '3.500 RSD', date: 'Okt 12 - Nov 12, 2024' },
                { name: 'Premium Annual', period: 'Godišnja', price: '52.800 RSD', date: 'Jan 2024 - Jan 2025' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: i * 0.06,
                    duration: 0.6,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  className="flex items-center justify-between p-4 px-4"
                  style={{
                    borderRadius: '18px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <div className="flex-1">
                    <div className="text-[14px] font-medium text-white/80 mb-0.5">{item.name}</div>
                    <div className="text-[12px] text-white/35">{item.period} • {item.date}</div>
                  </div>
                  <div className="text-[13px] font-medium text-white/50">{item.price}</div>
                </motion.div>
              ))}
            </div>
          </section>

        </div>
      </main>

      <BottomNav />

      {/* Buy Membership Modal - Premium Editorial Layout */}
      <AnimatePresence>
        {showBuyMembership && !isCheckoutOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              className="fixed inset-0 bg-black/60 z-40"
              onClick={() => setShowBuyMembership(false)}
              style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
            />

            {/* Modal Sheet */}
            <motion.div
              drag="y"
              dragControls={buyMembershipDragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.5 }}
              onDragEnd={(e, info) => {
                if (info.offset.y > 100 || info.velocity.y > 500) {
                  setShowBuyMembership(false);
                }
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              className="fixed bottom-0 left-0 right-0 z-50 overflow-hidden flex flex-col"
              style={{
                maxHeight: '92vh',
                borderTopLeftRadius: '32px',
                borderTopRightRadius: '32px',
                background: 'rgba(20, 20, 20, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(30px)',
                WebkitBackdropFilter: 'blur(30px)',
                borderBottom: 'none',
                boxShadow: '0 -10px 40px rgba(0,0,0,0.3)',
              }}
            >
              {/* Handle */}
              <div
                className="absolute top-0 left-0 right-0 pt-3 pb-4 flex justify-center z-50 touch-none cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => buyMembershipDragControls.start(e)}
              >
                <div
                  className="w-10 h-1 rounded-full"
                  style={{ background: 'rgba(255, 255, 255, 0.2)' }}
                />
              </div>
              <div className="h-6 flex-shrink-0" /> {/* Spacer for handle */}

              {/* Header - Editorial */}
              <div className="px-6 pt-3 pb-5 border-b border-white/5">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-white text-[28px] tracking-tight leading-none" style={{ fontWeight: 700 }}>
                    Choose Plan
                  </h2>
                  <button
                    onClick={() => setShowBuyMembership(false)}
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    <X className="w-5 h-5 text-white/50" strokeWidth={2} />
                  </button>
                </div>
                <p className="text-white/40 text-[14px]">All plans include gym access and locker room</p>
              </div>

              {/* Membership Cards - Refined Overview with Subtle Imagery */}
              <div
                className="overflow-y-auto px-6 py-6"
                style={{
                  maxHeight: 'calc(92vh - 140px)',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none'
                }}
              >
                <div className="space-y-3">
                  {AVAILABLE_MEMBERSHIPS.map((membership, index) => {
                    const isPopular = membership.id === 'premium';
                    const hint = PLAN_HINTS[membership.id] || '';

                    // Subtle accent colors for different plan types
                    const accentColor = membership.id === 'yoga' ? 'rgba(175, 82, 222, 0.4)' :
                      membership.id === 'crossfit' ? 'rgba(255, 159, 10, 0.4)' :
                        membership.id === 'swimming' ? 'rgba(90, 200, 250, 0.4)' :
                          'rgba(0, 230, 118, 0.4)';

                    return (
                      <motion.button
                        key={membership.id}
                        onClick={() => {
                          setSelectedMembership(membership);
                          setShowDetails(true);
                        }}
                        initial={{ opacity: 0, y: 12, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ 
                          delay: 0.35 + (index * 0.055), 
                          duration: 0.65,
                          ease: [0.25, 0.46, 0.45, 0.94]
                        }}
                        whileTap={{ 
                          scale: 0.985,
                          opacity: 0.92,
                          transition: { duration: 0.15, ease: [0.4, 0, 0.6, 1] }
                        }}
                        className="w-full relative overflow-hidden text-left group"
                        style={{
                          borderRadius: '22px',
                          height: '170px',
                        }}
                      >
                        {/* Background Image */}
                        <div className="absolute inset-0 z-0">
                          <img
                            src={membership.image}
                            alt=""
                            className="w-full h-full object-cover"
                            style={{ filter: 'blur(0.6px) brightness(1.45)' }}
                          />
                          <div className="absolute inset-0" style={{ background: 'rgba(0, 0, 0, 0.48)' }} />
                          <div className="absolute inset-0" style={{ background: 'rgba(10, 10, 10, 0.28)' }} />
                          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(10, 10, 10, 0.15) 0%, rgba(10, 10, 10, 0.42) 100%)' }} />
                        </div>

                        {/* Minimal Glass Border with subtle accent tint */}
                        <div
                          className="absolute inset-0 pointer-events-none z-20"
                          style={{
                            border: `1px solid ${accentColor.replace('0.4', '0.15')}`,
                            borderRadius: '22px',
                          }}
                        />

                        {/* Popular Badge - Top Right (doesn't affect layout flow) */}
                        {isPopular && (
                          <div
                            className="absolute top-4 right-4 z-30 px-2 py-0.5 rounded-lg"
                            style={{
                              background: 'rgba(0, 230, 118, 0.15)',
                              border: '1px solid rgba(0, 230, 118, 0.25)',
                              backdropFilter: 'blur(10px)',
                              WebkitBackdropFilter: 'blur(10px)',
                            }}
                          >
                            <span
                              className="text-[9px] leading-none block uppercase tracking-wider"
                              style={{
                                fontWeight: 600,
                                color: TOKENS.accent.activeGreen,
                              }}
                            >
                              Popular
                            </span>
                          </div>
                        )}

                        {/* Content - Vertical Flow */}
                        <div className="relative z-10 h-full p-6 flex flex-col justify-between">

                          {/* Top: Name + Hint */}
                          <div>
                            <h3
                              className="text-white tracking-tight leading-none mb-2"
                              style={{ fontSize: '22px', fontWeight: 600 }}
                            >
                              {membership.name}
                            </h3>

                            {hint && (
                              <p className="text-white/35 text-[13px] leading-snug">
                                {hint}
                              </p>
                            )}
                          </div>

                          {/* Bottom: Price + Chevron Row */}
                          <div className="flex items-end justify-between">
                            <div>
                              <div className="flex items-baseline gap-1.5">
                                <span
                                  className="text-white tracking-tight leading-none"
                                  style={{ fontSize: '28px', fontWeight: 600 }}
                                >
                                  {membership.price}
                                </span>
                                <span className="text-white/35 text-[14px]">
                                  RSD
                                </span>
                              </div>
                              <span className="text-white/35 text-[12px] mt-0.5 block">
                                {membership.period}
                              </span>
                            </div>

                            {/* Minimal chevron indicator with subtle accent */}
                            <div
                              className="w-7 h-7 rounded-full flex items-center justify-center"
                              style={{
                                background: accentColor.replace('0.4', '0.08'),
                                border: `1px solid ${accentColor.replace('0.4', '0.15')}`,
                              }}
                            >
                              <ChevronRight
                                className="w-4 h-4 transition-all duration-200 group-active:translate-x-0.5"
                                style={{ color: accentColor.replace('0.4', '0.6') }}
                                strokeWidth={2}
                              />
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Bottom spacing */}
                <div className="h-4" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Membership Details Sheet */}
      <AnimatePresence>
        {showDetails && selectedMembership && !isCheckoutOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              className="fixed inset-0 bg-black/70 z-[55]"
              onClick={() => {
                setShowDetails(false);
                setSelectedMembership(null);
              }}
              style={{ backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}
            />

            {/* Details Sheet - Completely Redesigned */}
            <motion.div
              drag="y"
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.5 }}
              onDragEnd={(e, info) => {
                if (info.offset.y > 100 || info.velocity.y > 500) {
                  setShowDetails(false);
                  setSelectedMembership(null);
                }
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.38, ease: [0.4, 0, 0.2, 1] }}
              className="fixed bottom-0 left-0 right-0 z-[60] overflow-hidden flex flex-col"
              style={{
                maxHeight: '88vh',
                borderTopLeftRadius: '32px',
                borderTopRightRadius: '32px',
                background: '#080808',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderBottom: 'none',
              }}
            >
              {/* Handle with subtle glass pill - minimal approach */}
              <div
                className="absolute top-0 left-0 right-0 pt-3 pb-8 flex justify-center z-50 pointer-events-auto touch-none cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => dragControls.start(e)}
              >
                <div
                  className="px-4 py-2 rounded-full"
                  style={{
                    background: 'rgba(0, 0, 0, 0.5)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                  }}
                >
                  <div
                    className="w-10 h-1 rounded-full"
                    style={{
                      background: 'rgba(255, 255, 255, 0.35)',
                    }}
                  />
                </div>
              </div>

              {/* Scrollable Content - smooth iOS-style */}
              <div
                className="flex-1 w-full overflow-y-auto"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  WebkitOverflowScrolling: 'touch',
                  overscrollBehavior: 'contain',
                }}
                ref={scrollContainerRef}
                onScroll={handleScroll}
              >
                <style>{`
                  .overflow-y-auto::-webkit-scrollbar {
                    display: none;
                  }
                `}</style>

                {/* Hero Image - Bleeds into top, deep fade */}
                <div className="relative overflow-hidden" style={{ height: '340px' }}>
                  {/* Image layer */}
                  <div className="absolute inset-0">
                    <img
                      src={selectedMembership.image}
                      alt=""
                      className="w-full h-full object-cover"
                      style={{ filter: 'blur(0.4px)', transform: 'scale(1.08)' }}
                    />
                  </div>

                  {/* Deep gradient fade - crucial for integration */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(to bottom, rgba(8, 8, 8, 0.1) 0%, rgba(8, 8, 8, 0.4) 35%, rgba(8, 8, 8, 0.85) 65%, rgba(8, 8, 8, 0.98) 85%, #080808 100%)'
                    }}
                  />

                  {/* Subtle glass accent - top left only */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0%, transparent 30%)'
                    }}
                  />

                  {/* Title overlaid at bottom of image - Apple Music style */}
                  <div className="absolute bottom-0 left-0 right-0 px-7 pb-8">
                    <motion.h2
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15, duration: 0.4 }}
                      className="text-white tracking-tight leading-none mb-2"
                      style={{ fontSize: '40px', fontWeight: 700 }}
                    >
                      {selectedMembership.name}
                    </motion.h2>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.22, duration: 0.4 }}
                      className="text-white/55 text-[16px] leading-relaxed"
                    >
                      {selectedMembership.subtitle}
                    </motion.p>
                  </div>
                </div>

                {/* Content area - natural flow with enough bottom space */}
                <div className="px-7 pt-2 pb-40">

                  {/* Price - prominent but calm */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.28, duration: 0.35 }}
                    className="mb-10"
                  >
                    <div className="flex items-baseline gap-2 mb-1">
                      <span
                        className="text-white tracking-tight leading-none"
                        style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.02em' }}
                      >
                        {selectedMembership.price}
                      </span>
                      <span className="text-white/35 text-[18px] pb-1">RSD</span>
                    </div>
                    <span className="text-white/40 text-[15px]">
                      per {selectedMembership.period}
                    </span>
                  </motion.div>

                  {/* Privileges - clean, spacious list */}
                  {selectedMembership.features && selectedMembership.features.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.34, duration: 0.35 }}
                    >
                      <h3 className="text-white/45 text-[13px] uppercase tracking-wider mb-6" style={{ fontWeight: 500 }}>
                        What's included
                      </h3>
                      <div className="space-y-3.5">
                        {selectedMembership.features.map((feature, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.38 + (index * 0.04), duration: 0.3 }}
                            className="flex items-start gap-4"
                          >
                            {/* Check indicator - ultra minimal */}
                            <div
                              className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                              style={{
                                background: 'rgba(0, 230, 118, 0.12)',
                                border: '1px solid rgba(0, 230, 118, 0.25)',
                              }}
                            >
                              <Check className="w-3 h-3" style={{ color: TOKENS.accent.activeGreen }} strokeWidth={3} />
                            </div>

                            {/* Feature text */}
                            <span className="text-white/75 text-[16px] leading-relaxed flex-1">
                              {feature}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* CTA - Fixed at bottom, grounded - Only for non-active memberships */}
              {!isActiveMembership(selectedMembership) && (
                <div
                  className="absolute bottom-0 left-0 right-0 px-7 pb-8 pt-5 pointer-events-none"
                  style={{
                    background: 'linear-gradient(to top, #080808 70%, transparent 100%)',
                  }}
                >
                  {/* Scroll indicator - visible only when at top */}
                  <AnimatePresence>
                    {scrollY < 40 && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.25 }}
                        className="flex justify-center mb-3 pointer-events-auto cursor-pointer"
                        onClick={scrollToBottom}
                      >
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
                          style={{
                            background: 'rgba(255, 255, 255, 0.06)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                          }}
                        >
                          <ChevronDown className="w-3.5 h-3.5 text-white/30" strokeWidth={2.5} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.35 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setIsCheckoutOpen(true);
                    }}
                    className="w-full py-4 rounded-[18px] pointer-events-auto"
                    style={{
                      background: 'linear-gradient(135deg, rgba(0, 230, 118, 0.12), rgba(0, 230, 118, 0.08))',
                      border: '1px solid rgba(0, 230, 118, 0.25)',
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                    }}
                  >
                    <span className="text-[17px] tracking-tight" style={{ fontWeight: 600, color: 'rgba(255, 255, 255, 0.95)' }}>
                      Continue to Payment
                    </span>
                  </motion.button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Checkout Modal - Same pattern as Shop */}
      <AnimatePresence>
        {isCheckoutOpen && selectedMembership && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              className="fixed inset-0 bg-black/60 z-[60]"
              onClick={() => setIsCheckoutOpen(false)}
              style={{ backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}
            />

            {/* Checkout Sheet */}
            <motion.div
              drag="y"
              dragControls={checkoutDragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.5 }}
              onDragEnd={(e, info) => {
                if (info.offset.y > 100 || info.velocity.y > 500) {
                  setIsCheckoutOpen(false);
                }
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.42, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="fixed bottom-0 left-0 right-0 z-[70] overflow-hidden flex flex-col"
              style={{
                maxHeight: '80vh',
                borderTopLeftRadius: '32px',
                borderTopRightRadius: '32px',
                background: 'rgba(20, 20, 20, 0.85)',
                border: `1px solid ${TOKENS.border.glass}`,
                backdropFilter: 'blur(30px)',
                WebkitBackdropFilter: 'blur(30px)',
                boxShadow: '0 -10px 40px rgba(0,0,0,0.3)',
              }}
            >
              {/* Handle */}
              <div
                className="absolute top-0 left-0 right-0 pt-3 pb-4 flex justify-center z-50 touch-none cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => checkoutDragControls.start(e)}
              >
                <div
                  className="w-10 h-1 rounded-full"
                  style={{ background: 'rgba(255, 255, 255, 0.2)' }}
                />
              </div>
              <div className="h-6 flex-shrink-0" /> {/* Spacer for handle */}

              {/* Header */}
              <div className="px-6 py-4 border-b border-white/5">
                <h2 className="text-white text-[22px] tracking-tight mb-1" style={{ fontWeight: 700 }}>
                  Potvrda kupovine
                </h2>
                <p className="text-white/50 text-[13px]">Izaberi način plaćanja</p>
              </div>

              {/* Content */}
              <div className="px-6 py-5">
                {/* Selected Membership Summary */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: MOTION.duration.base, ease: MOTION.ease.out }}
                  className="mb-6 rounded-2xl overflow-hidden"
                  style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
                >
                  {/* Image + Content */}
                  <div className="flex items-start gap-4 p-4">
                    {/* Membership Image - Compact with glass treatment */}
                    <div className="relative overflow-hidden rounded-xl flex-shrink-0" style={{ width: '64px', height: '64px' }}>
                      <img
                        src={selectedMembership.image}
                        alt={selectedMembership.name}
                        className="w-full h-full object-cover"
                        style={{ filter: 'brightness(0.8)' }}
                      />
                      {/* Subtle overlay */}
                      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, transparent 60%)' }} />
                      {/* Border */}
                      <div className="absolute inset-0 rounded-xl" style={{ border: '1px solid rgba(255, 255, 255, 0.1)' }} />
                    </div>

                    {/* Text Content */}
                    <div className="flex-1">
                      <h3 className="text-white text-[16px] leading-none mb-1.5" style={{ fontWeight: 600 }}>
                        {selectedMembership.name}
                      </h3>
                      <p className="text-white/50 text-[13px]">{selectedMembership.subtitle}</p>
                    </div>
                  </div>

                  {/* Price Section */}
                  <div className="px-4 pb-4 pt-2 border-t border-white/5 flex items-baseline justify-between">
                    <span className="text-white/60 text-[13px]">Ukupno</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-white text-[20px]" style={{ fontWeight: 700 }}>
                        {selectedMembership.price}
                      </span>
                      <span className="text-white/40 text-[13px]">RSD / {selectedMembership.period}</span>
                    </div>
                  </div>
                </motion.div>

                {/* Payment Method */}
                <div className="mb-6">
                  <h3 className="text-white/70 text-[13px] mb-3" style={{ fontWeight: 600 }}>Način plaćanja</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setPaymentMethod('card')}
                      className="w-full p-4 flex items-center gap-3 rounded-2xl"
                      style={{
                        background: paymentMethod === 'card' ? 'rgba(0, 230, 118, 0.08)' : 'rgba(255, 255, 255, 0.04)',
                        border: paymentMethod === 'card' ? `1px solid ${TOKENS.accent.activeGreen}` : '1px solid rgba(255, 255, 255, 0.08)',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{
                          background: paymentMethod === 'card' ? `${TOKENS.accent.activeGreen}20` : 'rgba(255, 255, 255, 0.06)',
                        }}
                      >
                        <CreditCard className="w-5 h-5" style={{ color: paymentMethod === 'card' ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.6)' }} strokeWidth={2} />
                      </div>
                      <span className="text-[15px]" style={{ fontWeight: 600, color: paymentMethod === 'card' ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.9)' }}>
                        Kartica
                      </span>
                    </button>

                    <button
                      onClick={() => setPaymentMethod('cash')}
                      className="w-full p-4 flex items-center gap-3 rounded-2xl"
                      style={{
                        background: paymentMethod === 'cash' ? 'rgba(0, 230, 118, 0.08)' : 'rgba(255, 255, 255, 0.04)',
                        border: paymentMethod === 'cash' ? `1px solid ${TOKENS.accent.activeGreen}` : '1px solid rgba(255, 255, 255, 0.08)',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-[18px]"
                        style={{
                          background: paymentMethod === 'cash' ? `${TOKENS.accent.activeGreen}20` : 'rgba(255, 255, 255, 0.06)',
                          color: paymentMethod === 'cash' ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.6)',
                          fontWeight: 600,
                        }}
                      >
                        💵
                      </div>
                      <span className="text-[15px]" style={{ fontWeight: 600, color: paymentMethod === 'cash' ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.9)' }}>
                        Keš
                      </span>
                    </button>
                  </div>
                </div>

                {/* Confirm Button */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePurchaseMembership}
                  disabled={isProcessing}
                  className="w-full py-4 rounded-2xl"
                  style={{
                    background: isProcessing
                      ? 'rgba(255, 255, 255, 0.05)'
                      : 'linear-gradient(135deg, rgba(0, 230, 118, 0.12), rgba(0, 230, 118, 0.08))',
                    border: `1px solid ${isProcessing ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 230, 118, 0.25)'}`,
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    opacity: isProcessing ? 0.6 : 1,
                  }}
                >
                  <span className="text-[16px] tracking-tight" style={{ fontWeight: 600, color: 'rgba(255, 255, 255, 0.95)' }}>
                    {isProcessing ? 'Procesiranje...' : 'Potvrdi kupovinu'}
                  </span>
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}