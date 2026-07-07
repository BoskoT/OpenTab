import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart } from 'lucide-react';
import { useState, useEffect } from 'react';

const TOKENS = {
  accent: {
    activeGreen: '#00E676',
    neutralWhite: 'rgba(255, 255, 255, 0.85)',
    neutralGray: 'rgba(255, 255, 255, 0.5)',
  },
};

interface FloatingMiniCartProps {
  itemCount: number;
  total: string;
  onOpen: () => void;
  isVisible: boolean;
  justAdded?: boolean;
}

export function FloatingMiniCart({ itemCount, total, onOpen, isVisible, justAdded }: FloatingMiniCartProps) {
  const [isReceiving, setIsReceiving] = useState(false);

  useEffect(() => {
    if (justAdded) {
      setIsReceiving(true);
      setTimeout(() => setIsReceiving(false), 600);
    }
  }, [justAdded]);

  return (
    <AnimatePresence>
      {isVisible && itemCount > 0 && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ 
            scale: 1, 
            opacity: 1,
          }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ 
            duration: 0.32, 
            ease: [0.34, 1.56, 0.64, 1],
          }}
          className="fixed bottom-[120px] right-6 z-30"
        >
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={onOpen}
            className="relative w-16 h-16 rounded-full flex items-center justify-center"
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: `1.5px solid rgba(255, 255, 255, 0.12)`,
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              boxShadow: isReceiving
                ? `0 0 0 0 rgba(0, 230, 118, 0.4), 0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.15)`
                : '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.15)',
            }}
          >
            {/* Ripple effect on receive */}
            <AnimatePresence>
              {isReceiving && (
                <>
                  <motion.div
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: 2.2, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      border: `2px solid ${TOKENS.accent.activeGreen}`,
                    }}
                  />
                  <motion.div
                    initial={{ scale: 1, opacity: 0.4 }}
                    animate={{ scale: 1.8, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      border: `2px solid ${TOKENS.accent.activeGreen}`,
                    }}
                  />
                </>
              )}
            </AnimatePresence>

            {/* Cart Icon */}
            <motion.div
              animate={{
                scale: isReceiving ? [1, 1.15, 1] : 1,
              }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              <ShoppingCart 
                className="w-6 h-6" 
                style={{ 
                  color: isReceiving ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.7)',
                  transition: 'color 0.3s ease',
                }} 
                strokeWidth={2.2} 
              />
            </motion.div>

            {/* Badge with count */}
            <motion.div
              key={itemCount}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ 
                duration: 0.3, 
                ease: [0.34, 1.56, 0.64, 1],
              }}
              className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1.5 rounded-full flex items-center justify-center"
              style={{
                background: TOKENS.accent.activeGreen,
                border: '2.5px solid rgba(7, 7, 7, 0.95)',
                boxShadow: `0 2px 12px ${TOKENS.accent.activeGreen}50`,
              }}
            >
              <span style={{ 
                fontSize: '11px', 
                fontWeight: 800, 
                color: '#000', 
                lineHeight: '22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {itemCount}
              </span>
            </motion.div>

            {/* Total indicator - appears on hover/press */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              whileHover={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute right-full mr-3 px-3 py-1.5 rounded-lg whitespace-nowrap pointer-events-none"
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
              }}
            >
              <p className="text-white/40 text-[9px] leading-none mb-0.5" style={{ fontWeight: 600 }}>
                TOTAL
              </p>
              <p className="text-[14px] leading-none" style={{ fontWeight: 800, color: TOKENS.accent.activeGreen }}>
                ${total}
              </p>
            </motion.div>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}