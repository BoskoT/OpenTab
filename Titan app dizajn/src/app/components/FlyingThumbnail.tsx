import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';

interface FlyingThumbnailProps {
  imageSrc: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  onComplete: () => void;
}

export function FlyingThumbnail({ 
  imageSrc, 
  startX, 
  startY, 
  endX, 
  endY, 
  onComplete 
}: FlyingThumbnailProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(onComplete, 650);
    return () => clearTimeout(timer);
  }, [onComplete]);

  // Calculate natural arc - goes up first, then down to cart
  const deltaX = endX - startX;
  const deltaY = endY - startY;
  const arcHeight = -120; // How high the arc goes

  return (
    <motion.div
      ref={ref}
      className="fixed pointer-events-none z-[100]"
      style={{
        left: startX,
        top: startY,
        width: 72,
        height: 72,
      }}
      initial={{
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        rotate: 0,
      }}
      animate={{
        x: [0, deltaX * 0.5, deltaX],
        y: [0, arcHeight, deltaY],
        scale: [1, 0.85, 0.4],
        opacity: [1, 1, 1, 0.8, 0],
        rotate: [0, -8, -12],
      }}
      transition={{
        duration: 0.65,
        ease: [0.25, 0.1, 0.25, 1],
        times: [0, 0.5, 1],
        opacity: {
          duration: 0.65,
          times: [0, 0.5, 0.7, 0.85, 1],
          ease: 'easeOut',
        },
      }}
    >
      <motion.div
        className="w-full h-full rounded-[18px] overflow-hidden relative"
        animate={{
          filter: [
            'blur(0px) brightness(1)',
            'blur(1px) brightness(1.1)',
            'blur(0px) brightness(1)',
          ],
        }}
        transition={{
          duration: 0.65,
          times: [0, 0.4, 1],
          ease: 'easeInOut',
        }}
        style={{
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.06))',
          border: '2px solid rgba(0, 230, 118, 0.3)',
          boxShadow: '0 8px 32px rgba(0, 230, 118, 0.25), inset 0 1px 2px rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        }}
      >
        {/* Subtle inner glow */}
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(circle at 30% 30%, rgba(0, 230, 118, 0.15), transparent 60%)',
            mixBlendMode: 'overlay',
          }}
        />
        
        <img
          src={imageSrc}
          alt="Product"
          className="w-full h-full object-contain relative z-10"
          style={{
            transform: 'scale(0.75)',
          }}
        />
      </motion.div>
    </motion.div>
  );
}