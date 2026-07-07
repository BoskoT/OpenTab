import { Home, ShoppingBag, Calendar, User, Ticket } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';

const TOKENS = {
  accent: {
    activeGreen: '#00E676',
  },
  border: {
    glass: 'rgba(255, 255, 255, 0.1)',
  },
  radius: {
    card: '24px',
  }
};

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div
      className="fixed bottom-6 left-4 right-4 px-6 py-5 z-30"
      style={{
        borderRadius: TOKENS.radius.card,
        background: 'rgba(255, 255, 255, 0.04)',
        border: `1px solid ${TOKENS.border.glass}`,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      <div className="flex items-center justify-around">

        {/* Classes */}
        <motion.button
          onClick={() => navigate('/classes')}
          className="flex flex-col items-center gap-1.5"
          whileTap={{ scale: 0.85 }}
          transition={{ duration: 0.1 }}
        >
          <motion.div
            animate={{ scale: isActive('/classes') ? [1, 1.08, 1] : 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Calendar
              className="w-6 h-6"
              style={{ color: isActive('/classes') ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.3)' }}
              strokeWidth={isActive('/classes') ? 2.5 : 2}
            />
          </motion.div>
        </motion.button>

        {/* Shop */}
        <motion.button
          onClick={() => navigate('/shop')}
          className="flex flex-col items-center gap-1.5"
          whileTap={{ scale: 0.85 }}
          transition={{ duration: 0.1 }}
        >
          <motion.div
            animate={{ scale: isActive('/shop') ? [1, 1.08, 1] : 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <ShoppingBag
              className="w-6 h-6"
              style={{ color: isActive('/shop') ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.3)' }}
              strokeWidth={isActive('/shop') ? 2.5 : 2}
            />
          </motion.div>
        </motion.button>

        {/* Home (Center) */}
        <motion.button
          onClick={() => navigate('/')}
          className="flex flex-col items-center gap-1.5"
          whileTap={{ scale: 0.85 }}
          transition={{ duration: 0.1 }}
        >
          <motion.div
            animate={{ scale: isActive('/') ? [1, 1.08, 1] : 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Home
              className="w-6 h-6"
              style={{ color: isActive('/') ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.3)' }}
              strokeWidth={isActive('/') ? 2.5 : 2}
            />
          </motion.div>
        </motion.button>

        {/* Memberships */}
        <motion.button
          onClick={() => navigate('/memberships')}
          className="flex flex-col items-center gap-1.5"
          whileTap={{ scale: 0.85 }}
          transition={{ duration: 0.1 }}
        >
          <motion.div
            animate={{ scale: isActive('/memberships') ? [1, 1.08, 1] : 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Ticket
              className="w-6 h-6"
              style={{ color: isActive('/memberships') ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.3)' }}
              strokeWidth={isActive('/memberships') ? 2.5 : 2}
            />
          </motion.div>
        </motion.button>

        {/* Profile */}
        <motion.button
          onClick={() => navigate('/profile')}
          className="flex flex-col items-center gap-1.5"
          whileTap={{ scale: 0.85 }}
          transition={{ duration: 0.1 }}
        >
          <motion.div
            animate={{ scale: isActive('/profile') ? [1, 1.08, 1] : 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <User
              className="w-6 h-6"
              style={{ color: isActive('/profile') ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.3)' }}
              strokeWidth={isActive('/profile') ? 2.5 : 2}
            />
          </motion.div>
        </motion.button>

      </div>
    </div>
  );
}