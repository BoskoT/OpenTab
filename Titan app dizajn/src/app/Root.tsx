import { Outlet } from 'react-router';
import { useState, useEffect, createContext, useContext } from 'react';
import { ScrollToTop } from './components/ScrollToTop';

// Product type for cart system
export interface Product {
  id: number;
  name: string;
  subtitle: string;
  price: string;
  oldPrice?: string;
  discount?: string;
  image: string;
}

// Cart context type
interface CartContextType {
  cart: { id: number; quantity: number }[];
  addToCart: (productId: number, product: Product, event?: React.MouseEvent<HTMLButtonElement>) => void;
  updateQuantity: (productId: number, delta: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  getCartTotal: () => string;
  cartItemCount: number;
  justAdded: boolean;
  productRegistry: Map<number, Product>;
}

// Create cart context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Hook to use cart context
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}

export default function Root() {
  // Global persistent cart state
  const [cart, setCart] = useState<{ id: number; quantity: number }[]>(() => {
    const saved = localStorage.getItem('fitness-titan-cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Global product registry - stores product info when added to cart
  const [productRegistry, setProductRegistry] = useState<Map<number, Product>>(() => {
    const saved = localStorage.getItem('fitness-titan-products');
    if (saved) {
      const products = JSON.parse(saved);
      return new Map(products);
    }
    return new Map();
  });

  const [justAdded, setJustAdded] = useState(false);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem('fitness-titan-cart', JSON.stringify(cart));
  }, [cart]);

  // Persist product registry
  useEffect(() => {
    localStorage.setItem('fitness-titan-products', JSON.stringify(Array.from(productRegistry.entries())));
  }, [productRegistry]);

  // Cart functions
  const addToCart = (productId: number, product: Product, event?: React.MouseEvent<HTMLButtonElement>) => {
    // Add product to registry if not already there
    if (!productRegistry.has(productId)) {
      setProductRegistry(new Map(productRegistry.set(productId, product)));
    }

    const existing = cart.find(item => item.id === productId);
    if (existing) {
      setCart(cart.map(item =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { id: productId, quantity: 1 }]);
    }

    // Trigger receiving feedback
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 650);
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => {
      const product = productRegistry.get(item.id);
      return sum + (product ? parseFloat(product.price) * item.quantity : 0);
    }, 0).toFixed(2);
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartContextValue: CartContextType = {
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
    cartItemCount,
    justAdded,
    productRegistry,
  };

  return (
    <CartContext.Provider value={cartContextValue}>
      <div className="w-full min-h-screen bg-[#050505]">
        <ScrollToTop />
        <Outlet />
      </div>
    </CartContext.Provider>
  );
}