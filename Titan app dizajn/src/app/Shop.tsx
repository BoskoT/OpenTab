import { Plus, Search, ShoppingCart, ChevronRight } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { CartModal } from './components/CartModal';
import { FlyingThumbnail } from './components/FlyingThumbnail';
import { FloatingMiniCart } from './components/FloatingMiniCart';
import { useCart } from './Root';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNotifications } from './hooks/useNotifications';

// Theme tokens - REFINED COLOR SYSTEM WITH SUPPORTING TONES
const TOKENS = {
  accent: {
    // Primary success/active - use sparingly
    activeGreen: '#00E676',

    // Supporting tones for hierarchy (NEW)
    warmGold: '#FFB340',       // Top Seller, Best Value
    coolBlue: '#5AC8FA',       // Recommended, Popular

    // Neutral accents - primary layer for secondary actions
    neutralWhite: 'rgba(255, 255, 255, 0.65)',
    neutralGray: 'rgba(255, 255, 255, 0.4)',
    neutralDim: 'rgba(255, 255, 255, 0.25)',

    // Status colors - semantic only
    softRed: '#FF453A',        // Errors, cancel, unavailable
    warmAmber: '#FFB340',      // Warnings, limited availability
    coolCyan: '#5AC8FA',       // Informational, passive

    // Legacy tokens (kept for backwards compatibility)
    lime: '#D4FF00',
    aqua: '#00E5FF',
    purple: '#B794F4',
    orange: '#FF9500',
    pink: '#FF2D55',
    ice: '#E8F4F8',
    red: '#FF3B30',
    teal: '#5AC8FA',
    gold: '#FFD700',
    softGreen: '#34C759',
    softOrange: '#FF9F0A',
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

const filters = [
  { id: 'all', label: 'Sve' },
  { id: 'protein', label: 'Proteini' },
  { id: 'vitamins', label: 'Vitamini' },
  { id: 'bars', label: 'Šipke' },
  { id: 'supplements', label: 'Dodaci' },
  { id: 'gear', label: 'Oprema' },
  { id: 'sale', label: 'Akcija' },
];

const promos = [
  {
    id: 1,
    title: 'Top Seller',
    subtitle: 'Najprodavaniji proizvodi',
    color: TOKENS.accent.warmGold,
    image: 'https://images.unsplash.com/photo-1764184661156-e8803cef9b67?w=800&q=80',
    filterId: 'top',
  },
  {
    id: 2,
    title: 'Limited Edition',
    subtitle: 'Dok traju zalihe',
    color: TOKENS.accent.softRed,
    image: 'https://images.unsplash.com/photo-1687041568037-dab13851ea14?w=800&q=80',
    filterId: 'limited',
  },
  {
    id: 3,
    title: 'Samo Danas',
    subtitle: '24h flash ponuda',
    color: TOKENS.accent.orange,
    image: 'https://images.unsplash.com/photo-1628078285096-6c99799b9c66?w=800&q=80',
    filterId: 'flash',
  },
  {
    id: 4,
    title: 'Novo u Ponudi',
    subtitle: 'Tek stiglo',
    color: TOKENS.accent.teal,
    image: 'https://images.unsplash.com/photo-1599989571484-100fa5168bf3?w=800&q=80',
    filterId: 'new',
  },
];

interface Product {
  id: number;
  name: string;
  subtitle: string;
  price: string;
  oldPrice?: string;
  discount?: string;
  discountPercent?: number;
  image: string;
  category: string;
  tags?: string[];
}

const products: Product[] = [
  // Proteini
  { id: 1, name: 'Whey Protein', subtitle: '2.5kg Premium', price: '5.490', oldPrice: '6.490', discount: '-15%', discountPercent: 15, image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400&q=80', category: 'protein', tags: ['top'] },
  { id: 2, name: 'Iso Whey Zero', subtitle: '2.27kg Chocolate', price: '7.990', image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=400&q=80', category: 'protein', tags: ['new'] },
  { id: 3, name: 'Casein Protein', subtitle: '1.8kg Vanilla', price: '4.890', oldPrice: '5.890', discount: '-17%', discountPercent: 17, image: 'https://images.unsplash.com/photo-1594498653385-d5172c532c00?w=400&q=80', category: 'protein', tags: ['flash'] },
  { id: 4, name: 'Vegan Protein', subtitle: '1kg Mixed Berry', price: '3.990', image: 'https://images.unsplash.com/photo-1622484211148-40ab4ace055e?w=400&q=80', category: 'protein', tags: ['new'] },
  { id: 5, name: 'Mass Gainer', subtitle: '3kg Chocolate', price: '4.290', oldPrice: '4.990', discount: '-14%', discountPercent: 14, image: 'https://images.unsplash.com/photo-1619453050746-af4b09673d8a?w=400&q=80', category: 'protein' },

  // Vitamini
  { id: 6, name: 'Multivitamin', subtitle: '90 Kapsula', price: '1.890', image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80', category: 'vitamins', tags: ['top'] },
  { id: 7, name: 'Vitamin D3', subtitle: '120 Kapsula', price: '990', image: 'https://images.unsplash.com/photo-1550572017-edd951b55104?w=400&q=80', category: 'vitamins' },
  { id: 8, name: 'Vitamin C 1000', subtitle: '100 Tableta', price: '790', oldPrice: '990', discount: '-20%', discountPercent: 20, image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80', category: 'vitamins', tags: ['flash'] },
  { id: 9, name: 'Omega 3', subtitle: '100 Gelova', price: '1.490', image: 'https://images.unsplash.com/photo-1577401239170-897942555fb3?w=400&q=80', category: 'vitamins' },
  { id: 10, name: 'ZMA Complex', subtitle: '90 Kapsula', price: '1.290', image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=400&q=80', category: 'vitamins' },

  // Šipke (Bars)
  { id: 11, name: 'Protein Bar', subtitle: 'Box 12 komada', price: '2.490', oldPrice: '2.990', discount: '-17%', discountPercent: 17, image: 'https://images.unsplash.com/photo-1622484212850-eb596d769eab?w=400&q=80', category: 'bars', tags: ['top'] },
  { id: 12, name: 'Energy Bar', subtitle: 'Box 24 komada', price: '3.290', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&q=80', category: 'bars', tags: ['new'] },
  { id: 13, name: 'Low Carb Bar', subtitle: 'Box 12 komada', price: '2.790', image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=400&q=80', category: 'bars' },
  { id: 14, name: 'Oat Bar', subtitle: 'Box 18 komada', price: '1.990', oldPrice: '2.490', discount: '-20%', discountPercent: 20, image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=400&q=80', category: 'bars', tags: ['flash'] },

  // Dodaci (Supplements)
  { id: 15, name: 'Creatine Pro', subtitle: 'Monohydrate 500g', price: '1.990', image: 'https://images.unsplash.com/photo-1619451334792-150fd785ee74?w=400&q=80', category: 'supplements', tags: ['top'] },
  { id: 16, name: 'BCAA Recovery', subtitle: 'Advanced Formula', price: '2.490', image: 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=400&q=80', category: 'supplements' },
  { id: 17, name: 'Pre-Workout', subtitle: '300g Fruit Punch', price: '2.990', oldPrice: '3.490', discount: '-14%', discountPercent: 14, image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&q=80', category: 'supplements', tags: ['limited'] },
  { id: 18, name: 'L-Glutamine', subtitle: '500g Powder', price: '1.790', image: 'https://images.unsplash.com/photo-1532384748853-8f54a8f476e2?w=400&q=80', category: 'supplements' },
  { id: 19, name: 'Fat Burner', subtitle: '120 Kapsula', price: '2.290', oldPrice: '2.890', discount: '-21%', discountPercent: 21, image: 'https://images.unsplash.com/photo-1526401485004-46910ecc8e51?w=400&q=80', category: 'supplements', tags: ['flash'] },
  { id: 20, name: 'Tribulus', subtitle: '90 Tableta', price: '1.590', image: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&q=80', category: 'supplements' },

  // Oprema (Gear)
  { id: 21, name: 'Shaker Pro', subtitle: '700ml Premium', price: '890', image: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?w=400&q=80', category: 'gear', tags: ['top'] },
  { id: 22, name: 'Gym Bag', subtitle: 'Waterproof 40L', price: '3.490', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', category: 'gear', tags: ['new'] },
  { id: 23, name: 'Lifting Belt', subtitle: 'Leather M/L/XL', price: '2.990', oldPrice: '3.990', discount: '-25%', discountPercent: 25, image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&q=80', category: 'gear', tags: ['limited'] },
  { id: 24, name: 'Wrist Wraps', subtitle: 'Pair Heavy Duty', price: '990', image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80', category: 'gear' },
  { id: 25, name: 'Knee Sleeves', subtitle: 'Pair 7mm Neoprene', price: '2.490', image: 'https://images.unsplash.com/photo-1597347316205-36f6c451902a?w=400&q=80', category: 'gear' },
  { id: 26, name: 'Gym Gloves', subtitle: 'Ventilated S-XL', price: '1.290', oldPrice: '1.590', discount: '-19%', discountPercent: 19, image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=400&q=80', category: 'gear', tags: ['flash'] },
];

export default function Shop() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedPromoFilter, setSelectedPromoFilter] = useState<string | null>(null);
  const { cart, addToCart, updateQuantity, removeFromCart, clearCart, getCartTotal, cartItemCount } = useCart();
  const { showNotification } = useNotifications();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [addedProductId, setAddedProductId] = useState<number | null>(null);
  const [flyingThumbnail, setFlyingThumbnail] = useState<{
    imageSrc: string;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
  } | null>(null);

  // Filter products based on search, category, promo, and discount
  const filteredProducts = products.filter((product) => {
    // Search filter
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.subtitle.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    // Promo filter (from special offers cards)
    if (selectedPromoFilter) {
      return product.tags?.includes(selectedPromoFilter);
    }

    // Category filter
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'sale') return !!product.discount;
    return product.category === selectedFilter;
  });

  const handlePromoClick = (promoId: string) => {
    if (selectedPromoFilter === promoId) {
      setSelectedPromoFilter(null);
    } else {
      setSelectedPromoFilter(promoId);
      setSelectedFilter('all'); // Reset category filter when promo is selected
    }
  };

  const handleFilterClick = (filterId: string) => {
    setSelectedFilter(filterId);
    setSelectedPromoFilter(null); // Clear promo filter when category is selected
  };

  const handleAddToCart = (productId: number, event: React.MouseEvent<HTMLButtonElement>) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    addToCart(productId, product, event);

    // Show Apple-style notification
    showNotification(
      'Fitness Titan', 
      `${product.name} dodat u korpu`, 
      'shop',
      3000
    );

    // Trigger receiving feedback on cart
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 650);

    // Flash green on the specific product button
    setAddedProductId(productId);
    setTimeout(() => setAddedProductId(null), 500);

    // Get button position for flying animation
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();

    if (product) {
      // Target is the center of the circular cart orb
      // Cart is 64px (w-16) positioned at bottom-[120px] right-6 (24px from right)
      const cartSize = 64;
      const cartCenterX = window.innerWidth - 24 - (cartSize / 2);
      const cartCenterY = window.innerHeight - 120 - (cartSize / 2);

      setFlyingThumbnail({
        imageSrc: product.image,
        startX: rect.left + rect.width / 2 - 36, // Center of thumbnail (72px / 2)
        startY: rect.top + rect.height / 2 - 36,
        endX: cartCenterX - 36, // Adjust for thumbnail size
        endY: cartCenterY - 36,
      });
    }
  };

  return (
    <div className="relative min-h-screen" style={{ background: TOKENS.bg.gradient }}>
      {/* Subtle ambient glow */}
      <div
        className="fixed top-[-100px] left-1/2 -translate-x-1/2 w-[380px] h-[380px] rounded-full opacity-[0.015] blur-[110px] pointer-events-none z-0"
        style={{
          background: `radial-gradient(circle, ${TOKENS.accent.activeGreen}, transparent 70%)`,
        }}
      ></div>

      {/* Status Bar */}
      <div className="relative h-[44px] flex items-center justify-between px-6 pt-2 z-10">
        <span className="text-white text-[15px]">9:41</span>
        <div className="flex gap-1.5">
          <div className="w-[17px] h-[10.5px] bg-white/80 rounded-[2px]"></div>
          <div className="w-[15.5px] h-[10.5px] bg-white/80 rounded-[2px]"></div>
          <div className="w-[24.5px] h-[11.5px] bg-white/40 rounded-[4px] border border-white/80 relative">
            <div className="absolute right-[-2px] top-[3.5px] w-[1.5px] h-[4.5px] bg-white/80 rounded-r-[1px]"></div>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="relative flex-1 overflow-y-auto overflow-x-hidden z-10" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <style>{`::-webkit-scrollbar { display: none; }`}</style>

        <div className={`px-6 pt-3 ${cartItemCount > 0 ? 'pb-[220px]' : 'pb-[120px]'}`}>

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-white text-[28px] tracking-tight leading-none mb-1" style={{ fontWeight: 700 }}>
                Shop
              </h1>
              <p className="text-white/40 text-[14px]">Premium supplements & gear</p>
            </div>

            {/* Cart Button */}
            <motion.button
              className="w-11 h-11 rounded-full flex items-center justify-center relative"
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.1 }}
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: `1px solid ${TOKENS.border.glass}`,
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
              }}
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingCart className="w-[19px] h-[19px] text-white/50" strokeWidth={2} />
              {cartItemCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{
                    background: TOKENS.accent.activeGreen,
                    border: '2px solid #070707',
                  }}
                >
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#000' }}>
                    {cartItemCount}
                  </span>
                </motion.div>
              )}
            </motion.button>
          </div>

          {/* Search Bar - Refined for premium feel */}
          <div
            className="mb-5 px-4 py-3 flex items-center gap-3"
            style={{
              borderRadius: TOKENS.radius.button,
              background: 'rgba(255, 255, 255, 0.03)',
              border: `1px solid rgba(255, 255, 255, 0.08)`,
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            <Search className="w-[17px] h-[17px] text-white/25" strokeWidth={2.2} />
            <input
              type="text"
              placeholder="Pretraži proizvode..."
              className="flex-1 bg-transparent text-white text-[15px] placeholder-white/25 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filter Chips - Refined minimal style */}
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {filters.map((filter) => (
              <motion.button
                key={filter.id}
                onClick={() => handleFilterClick(filter.id)}
                className="px-4 py-2 rounded-full whitespace-nowrap flex-shrink-0 flex items-center justify-center"
                initial={false}
                animate={{
                  scale: selectedFilter === filter.id ? [1, 1.02, 1] : 1,
                }}
                whileTap={{ scale: 0.96 }}
                transition={{
                  duration: 0.18,
                  ease: "easeOut"
                }}
                style={{
                  background: selectedFilter === filter.id
                    ? `rgba(255, 255, 255, 0.08)`
                    : 'rgba(255, 255, 255, 0.02)',
                  border: selectedFilter === filter.id
                    ? `1px solid rgba(255, 255, 255, 0.15)`
                    : `1px solid rgba(255, 255, 255, 0.06)`,
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  minHeight: '34px',
                }}
              >
                <span
                  className="text-[13px] leading-none"
                  style={{
                    fontWeight: selectedFilter === filter.id ? 600 : 500,
                    color: selectedFilter === filter.id ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.4)',
                  }}
                >
                  {filter.label}
                </span>
              </motion.button>
            ))}
          </div>

          {/* Special Offers Section */}
          <div className="mb-7">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white text-[19px] tracking-tight" style={{ fontWeight: 700 }}>Specijalne ponude</h2>
              <button className="flex items-center gap-1">
                <span className="text-white/40 text-[13px]" style={{ fontWeight: 500 }}>Sve</span>
                <ChevronRight className="w-4 h-4 text-white/40" strokeWidth={2} />
              </button>
            </div>

            {/* Promo Carousel - Structured Glass Widgets */}
            <div className="flex gap-4 overflow-x-auto pb-2 -mx-6 px-6" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              {promos.map((promo) => (
                <motion.div
                  key={promo.id}
                  whileTap={{ scale: 0.98 }}
                  className={`flex-shrink-0 w-[280px] h-[140px] relative overflow-hidden cursor-pointer ${selectedPromoFilter === promo.filterId ? 'ring-2 ring-white/30' : ''}`}
                  style={{
                    borderRadius: '26px',
                  }}
                  onClick={() => handlePromoClick(promo.filterId)}
                >
                  {/* Image Layer - Clean, no overlay */}
                  <div
                    className="absolute inset-0"
                    style={{
                      borderRadius: '26px',
                      overflow: 'hidden',
                    }}
                  >
                    <ImageWithFallback
                      src={promo.image}
                      alt={promo.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* White border frame only - no glass */}
                  <div
                    className="absolute inset-0"
                    style={{
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '26px',
                      boxShadow: 'inset 0 0.5px 0 rgba(255, 255, 255, 0.15)',
                    }}
                  >
                    {/* Content - Badge & Text */}
                    <div className="h-full flex flex-col justify-end p-5">
                      {/* Frosted Badge */}
                      <div
                        className="inline-flex items-center px-3 py-1.5 rounded-lg mb-2 self-start"
                        style={{
                          background: 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          backdropFilter: 'blur(10px)',
                          WebkitBackdropFilter: 'blur(10px)',
                          boxShadow: 'inset 0 0.5px 0 rgba(255, 255, 255, 0.2)',
                        }}
                      >
                        <span
                          className="text-[11px] uppercase tracking-wider leading-none"
                          style={{
                            fontWeight: 700,
                            color: 'rgba(255, 255, 255, 0.95)',
                          }}
                        >
                          {promo.title}
                        </span>
                      </div>

                      {/* Subtitle */}
                      <p
                        className="text-[13px] leading-snug"
                        style={{
                          fontWeight: 500,
                          color: 'rgba(255, 255, 255, 0.75)',
                        }}
                      >
                        {promo.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Products Section */}
          <div className="mb-4">
            <h2 className="text-white text-[19px] tracking-tight mb-4" style={{ fontWeight: 700 }}>Svi proizvodi</h2>
          </div>

          {/* Products Grid - Increased Width */}
          <div className="grid grid-cols-2 gap-4">
            {filteredProducts.length === 0 ? (
              <div className="col-span-2 py-12 text-center text-white/40">Nema pronađenih proizvoda.</div>
            ) : (
              filteredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: index * 0.05,
                    ease: "easeOut"
                  }}
                  whileTap={{ scale: 0.98 }}
                  className="relative overflow-hidden cursor-pointer"
                  style={{
                    borderRadius: TOKENS.radius.widget,
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: `1px solid ${TOKENS.border.glass}`,
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                  }}
                >
                  {/* Product Image Container - More Breathing Room */}
                  <div className="relative w-full overflow-hidden mb-3 flex items-center justify-center p-0"
                    style={{
                      height: '120px',
                      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.02), rgba(255, 255, 255, 0.01))',
                    }}
                  >
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain"
                      style={{ transform: 'scale(0.9)' }}
                    />

                    {/* Badges Container */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-2">
                      {/* Discount Badge - Premium frosted glass */}
                      {product.discount && (
                        <div
                          className="px-3 py-1.5 rounded-lg flex items-center justify-center"
                          style={{
                            background: 'rgba(255, 255, 255, 0.08)',
                            border: '1px solid rgba(255, 255, 255, 0.15)',
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)',
                            boxShadow: 'inset 0 0.5px 0 rgba(255, 255, 255, 0.2)',
                          }}
                        >
                          <span
                            className="text-[11px] leading-none tracking-wider"
                            style={{
                              fontWeight: 700,
                              color: 'rgba(255, 255, 255, 0.9)',
                            }}
                          >
                            {product.discount}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="px-4 pb-4">
                    <p className="text-white/40 text-[11px] mb-1" style={{ fontWeight: 500 }}>
                      {product.subtitle}
                    </p>
                    <h3 className="text-white text-[15px] mb-3 leading-tight" style={{ fontWeight: 700 }}>
                      {product.name}
                    </h3>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[18px] leading-none" style={{ fontWeight: 700, color: TOKENS.accent.activeGreen }}>
                          {product.price} RSD
                        </p>
                        {product.oldPrice && (
                          <p className="text-[11px] line-through" style={{ color: 'rgba(255, 255, 255, 0.25)' }}>
                            {product.oldPrice} RSD
                          </p>
                        )}
                      </div>

                      {/* Add to Cart Button - Neutral by default, green flash on add */}
                      <motion.button
                        className="w-9 h-9 rounded-full flex items-center justify-center"
                        animate={{
                          background: addedProductId === product.id
                            ? `${TOKENS.accent.activeGreen}40`
                            : 'rgba(255, 255, 255, 0.08)',
                          borderColor: addedProductId === product.id
                            ? `${TOKENS.accent.activeGreen}70`
                            : 'rgba(255, 255, 255, 0.15)',
                        }}
                        transition={{ duration: 0.2 }}
                        style={{
                          border: '1px solid',
                          backdropFilter: 'blur(10px)',
                          WebkitBackdropFilter: 'blur(10px)',
                        }}
                        onClick={(e) => handleAddToCart(product.id, e)}
                      >
                        <motion.div
                          animate={{
                            color: addedProductId === product.id
                              ? TOKENS.accent.activeGreen
                              : TOKENS.accent.neutralWhite,
                          }}
                          transition={{ duration: 0.2 }}
                        >
                          <Plus className="w-[17px] h-[17px]" strokeWidth={2.5} />
                        </motion.div>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNav />

      {/* Cart Modal */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQuantity={updateQuantity}
        removeFromCart={removeFromCart}
        getCartTotal={getCartTotal}
        products={products}
        clearCart={clearCart}
      />

      {/* Flying Thumbnail Animation */}
      {flyingThumbnail && (
        <FlyingThumbnail
          imageSrc={flyingThumbnail.imageSrc}
          startX={flyingThumbnail.startX}
          startY={flyingThumbnail.startY}
          endX={flyingThumbnail.endX}
          endY={flyingThumbnail.endY}
          onComplete={() => setFlyingThumbnail(null)}
        />
      )}

      {/* Floating Mini Cart */}
      <FloatingMiniCart
        itemCount={cartItemCount}
        total={getCartTotal()}
        onOpen={() => setIsCartOpen(true)}
        isVisible={cartItemCount > 0}
        justAdded={justAdded}
      />
    </div>
  );
}