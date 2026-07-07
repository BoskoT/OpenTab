import { motion, AnimatePresence, useDragControls } from 'motion/react';
import { X, Plus, Minus, Trash2, CreditCard } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useState } from 'react';
import { useCart, type Product } from '../Root';

const TOKENS = {
  accent: {
    activeGreen: '#00E676',
    softRed: '#FF453A',
    neutralWhite: 'rgba(255, 255, 255, 0.85)',
    neutralGray: 'rgba(255, 255, 255, 0.4)',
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

interface CartItem {
  id: number;
  quantity: number;
}

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  updateQuantity: (id: number, delta: number) => void;
  removeFromCart: (id: number) => void;
  getCartTotal: () => string;
  clearCart: () => void;
}

export function CartModal({
  isOpen,
  onClose,
  cart,
  products,
  updateQuantity,
  removeFromCart,
  getCartTotal,
  clearCart,
}: CartModalProps) {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');
  const [isProcessing, setIsProcessing] = useState(false);

  const cartDragControls = useDragControls();
  const checkoutDragControls = useDragControls();

  const handleCheckout = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsCheckoutOpen(false);
      onClose();
      clearCart(); // Clear the cart after successful checkout
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
            style={{ backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
          />

          {/* Cart Sheet */}
          <motion.div
            drag="y"
            dragControls={cartDragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(e, info) => {
              if (info.offset.y > 100 || info.velocity.y > 500) {
                onClose();
              }
            }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="fixed bottom-0 left-0 right-0 z-50 max-h-[85vh] overflow-hidden flex flex-col"
            style={{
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
              onPointerDown={(e) => cartDragControls.start(e)}
            >
              <div
                className="w-10 h-1 rounded-full"
                style={{ background: 'rgba(255, 255, 255, 0.2)' }}
              />
            </div>
            <div className="h-6 flex-shrink-0" /> {/* Spacer for handle */}

            {/* Header */}
            <div className="flex items-center justify-between px-6 pb-4">
              <h2 className="text-white text-[22px]" style={{ fontWeight: 700 }}>
                Your Cart
              </h2>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: `1px solid ${TOKENS.border.glass}`,
                }}
              >
                <X className="w-5 h-5 text-white/50" strokeWidth={2} />
              </motion.button>
            </div>

            {/* Cart Items */}
            <div className="overflow-y-auto max-h-[50vh] px-6 pb-6">
              {cart.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-white/40 text-[15px]">Your cart is empty</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item, index) => {
                    const product = products.find((p) => p.id === item.id);
                    if (!product) return null;

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.24, delay: index * 0.04 }}
                        className="flex items-center gap-4 p-3 rounded-[18px]"
                        style={{
                          background: 'rgba(255, 255, 255, 0.03)',
                          border: `1px solid ${TOKENS.border.glass}`,
                        }}
                      >
                        {/* Product Image */}
                        <div
                          className="w-16 h-16 rounded-[14px] overflow-hidden flex-shrink-0"
                          style={{
                            background: 'rgba(255, 255, 255, 0.04)',
                          }}
                        >
                          <ImageWithFallback
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-contain"
                            style={{ transform: 'scale(0.8)' }}
                          />
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-white text-[14px] mb-0.5" style={{ fontWeight: 600 }}>
                            {product.name}
                          </h4>
                          <p className="text-white/40 text-[12px]" style={{ fontWeight: 500 }}>
                            ${product.price}
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2">
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center"
                            style={{
                              background: 'rgba(255, 255, 255, 0.06)',
                              border: `1px solid ${TOKENS.border.glass}`,
                            }}
                          >
                            <Minus className="w-3.5 h-3.5 text-white/60" strokeWidth={2.5} />
                          </motion.button>

                          <span className="text-white text-[14px] w-6 text-center" style={{ fontWeight: 600 }}>
                            {item.quantity}
                          </span>

                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center"
                            style={{
                              background: `${TOKENS.accent.activeGreen}20`,
                              border: `1px solid ${TOKENS.accent.activeGreen}50`,
                            }}
                          >
                            <Plus className="w-3.5 h-3.5" style={{ color: TOKENS.accent.activeGreen }} strokeWidth={2.5} />
                          </motion.button>
                        </div>

                        {/* Remove Button */}
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => removeFromCart(item.id)}
                          className="w-7 h-7 rounded-full flex items-center justify-center"
                          style={{
                            background: 'rgba(255, 69, 58, 0.08)',
                            border: `1px solid ${TOKENS.accent.softRed}40`,
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" style={{ color: TOKENS.accent.softRed }} strokeWidth={2} />
                        </motion.button>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div
                className="px-6 py-5"
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderTop: `1px solid ${TOKENS.border.glass}`,
                }}
              >
                {/* Total */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-white/60 text-[15px]" style={{ fontWeight: 500 }}>
                    Total
                  </span>
                  <span className="text-[24px]" style={{ fontWeight: 700, color: TOKENS.accent.activeGreen }}>
                    ${getCartTotal()}
                  </span>
                </div>

                {/* Checkout Button - Green glassy style without shadow */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsCheckoutOpen(true)}
                  className="w-full py-4 rounded-[16px] flex items-center justify-center gap-2"
                  style={{
                    background: 'linear-gradient(135deg, rgba(0, 230, 118, 0.12), rgba(0, 230, 118, 0.08))',
                    border: '1px solid rgba(0, 230, 118, 0.25)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                  }}
                >
                  <CreditCard className="w-5 h-5" style={{ color: 'rgba(0, 230, 118, 0.95)' }} strokeWidth={2.5} />
                  <span className="text-[16px]" style={{ fontWeight: 700, color: 'rgba(255, 255, 255, 0.95)' }}>
                    Proceed to Checkout
                  </span>
                </motion.button>
              </div>
            )}
          </motion.div>

          {/* Checkout Modal */}
          <AnimatePresence>
            {isCheckoutOpen && (
              <>
                {/* Checkout Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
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
                  transition={{ duration: 0.32, ease: 'easeOut' }}
                  className="fixed bottom-0 left-0 right-0 z-[70] overflow-hidden flex flex-col"
                  style={{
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

                  {/* Checkout Content */}
                  <div className="px-6 pb-8">
                    <h2 className="text-white text-[22px] mb-6" style={{ fontWeight: 700 }}>
                      Select Payment Method
                    </h2>

                    {/* Payment Methods */}
                    <div className="space-y-3 mb-6">
                      {/* Card */}
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setPaymentMethod('card')}
                        className="w-full p-4 rounded-[18px] flex items-center gap-3"
                        style={{
                          background: paymentMethod === 'card' ? 'rgba(0, 230, 118, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                          border: paymentMethod === 'card' ? `1px solid ${TOKENS.accent.activeGreen}50` : `1px solid ${TOKENS.border.glass}`,
                        }}
                      >
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center"
                          style={{
                            background: paymentMethod === 'card' ? `${TOKENS.accent.activeGreen}20` : 'rgba(255, 255, 255, 0.04)',
                          }}
                        >
                          <CreditCard className="w-5 h-5" style={{ color: paymentMethod === 'card' ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.5)' }} strokeWidth={2} />
                        </div>
                        <div className="flex-1 text-left">
                          <p className="text-white text-[15px] mb-0.5" style={{ fontWeight: 600 }}>
                            Credit/Debit Card
                          </p>
                          <p className="text-white/40 text-[12px]" style={{ fontWeight: 500 }}>
                            Pay securely online
                          </p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center`}
                          style={{
                            borderColor: paymentMethod === 'card' ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.2)',
                          }}
                        >
                          {paymentMethod === 'card' && (
                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: TOKENS.accent.activeGreen }} />
                          )}
                        </div>
                      </motion.button>

                      {/* Cash */}
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setPaymentMethod('cash')}
                        className="w-full p-4 rounded-[18px] flex items-center gap-3"
                        style={{
                          background: paymentMethod === 'cash' ? 'rgba(0, 230, 118, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                          border: paymentMethod === 'cash' ? `1px solid ${TOKENS.accent.activeGreen}50` : `1px solid ${TOKENS.border.glass}`,
                        }}
                      >
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center"
                          style={{
                            background: paymentMethod === 'cash' ? `${TOKENS.accent.activeGreen}20` : 'rgba(255, 255, 255, 0.04)',
                          }}
                        >
                          <span className="text-[20px]">💵</span>
                        </div>
                        <div className="flex-1 text-left">
                          <p className="text-white text-[15px] mb-0.5" style={{ fontWeight: 600 }}>
                            Cash on Delivery
                          </p>
                          <p className="text-white/40 text-[12px]" style={{ fontWeight: 500 }}>
                            Pay when you receive
                          </p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center`}
                          style={{
                            borderColor: paymentMethod === 'cash' ? TOKENS.accent.activeGreen : 'rgba(255, 255, 255, 0.2)',
                          }}
                        >
                          {paymentMethod === 'cash' && (
                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: TOKENS.accent.activeGreen }} />
                          )}
                        </div>
                      </motion.button>
                    </div>

                    {/* Order Summary */}
                    <div className="p-4 rounded-[16px] mb-6" style={{
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: `1px solid ${TOKENS.border.glass}`,
                    }}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white/60 text-[14px]" style={{ fontWeight: 500 }}>Subtotal</span>
                        <span className="text-white text-[14px]" style={{ fontWeight: 600 }}>${getCartTotal()}</span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white/60 text-[14px]" style={{ fontWeight: 500 }}>Delivery</span>
                        <span className="text-white text-[14px]" style={{ fontWeight: 600 }}>Free</span>
                      </div>
                      <div className="h-px bg-white/10 my-3" />
                      <div className="flex items-center justify-between">
                        <span className="text-white text-[16px]" style={{ fontWeight: 600 }}>Total</span>
                        <span className="text-[20px]" style={{ fontWeight: 700, color: TOKENS.accent.activeGreen }}>
                          ${getCartTotal()}
                        </span>
                      </div>
                    </div>

                    {/* Confirm Button - Green glassy style without shadow */}
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCheckout}
                      disabled={isProcessing}
                      className="w-full py-4 rounded-[16px] flex items-center justify-center"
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
                      <span className="text-[16px]" style={{ fontWeight: 700, color: 'rgba(255, 255, 255, 0.95)' }}>
                        {isProcessing ? 'Processing...' : 'Confirm Order'}
                      </span>
                    </motion.button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}