import { useEffect, useRef } from 'react';
import { X, Plus, Minus, ShoppingBag, ArrowRight, MapPin } from 'lucide-react';
import { useRestaurant } from '@/store/RestaurantContext';

export default function CartSidebar() {
  const {
    user,
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    cartTotal,
    setCurrentView,
    setIntendedView,
    setSelectedCategory,
  } = useRestaurant();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  const goToMenu = () => {
    setIsCartOpen(false);
    setCurrentView('menu');
    setSelectedCategory('all');
    setTimeout(() => {
      const el = document.querySelector('#menu');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    if (user) {
      setCurrentView('checkout');
    } else {
      setIntendedView('checkout');
      setCurrentView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (!isCartOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] animate-fade-in"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Sidebar */}
      <div
        ref={sidebarRef}
        className="fixed top-0 right-0 h-full w-full max-w-md bg-[#171717] z-[60] shadow-2xl animate-slide-in-right flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Your Cart</h2>
            <p className="text-white/50 text-sm">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} items
            </p>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 hide-scrollbar">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-4">
                <ShoppingBag className="w-12 h-12 text-white/30" />
              </div>
              <h3 className="text-xl font-medium text-white mb-2">Your cart is empty</h3>
              <p className="text-white/50 mb-6">Add some delicious items to get started</p>
              <button
                onClick={goToMenu}
                className="bg-[#5b1a57] hover:bg-[#3d0f3a] text-white px-6 py-3 rounded-xl font-medium transition-colors"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item, index) => (
                <div
                  key={item.id}
                  className="flex gap-4 bg-[#0a0a0a] rounded-xl p-4 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Image */}
                  <div className="w-20 h-20 bg-[#171717] rounded-lg flex items-center justify-center flex-shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-contain"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate">{item.name}</h4>
                    <p className="text-red-500 font-medium">
                      Rs. {item.price.toLocaleString()}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 bg-white/10 hover:bg-white/20 rounded-md flex items-center justify-center transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-7 h-7 bg-white/10 hover:bg-white/20 rounded-md flex items-center justify-center transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Remove & Total */}
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 hover:bg-red-500/20 rounded transition-colors"
                    >
                      <X className="w-4 h-4 text-white/50 hover:text-red-500" />
                    </button>
                    <span className="font-medium text-white">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-white/10 p-6 space-y-4">
            {/* Delivery Note */}
            <div className="flex items-center gap-2 text-sm text-white/50">
              <MapPin className="w-4 h-4" />
              <span>Delivery fee calculated at checkout</span>
            </div>

            {/* Subtotal */}
            <div className="flex justify-between items-center">
              <span className="text-white/60">Subtotal</span>
              <span className="font-medium text-white">
                Rs. {cartTotal.toLocaleString()}
              </span>
            </div>

            {/* Checkout Button */}
            <button
              onClick={handleCheckout}
              className="w-full bg-[#5b1a57] hover:bg-[#3d0f3a] text-white py-4 rounded-xl font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#5b1a57]/30 flex items-center justify-center gap-2"
            >
              Proceed to Checkout
              <ArrowRight className="w-5 h-5" />
            </button>

            {/* Continue Shopping */}
            <button
              onClick={goToMenu}
              className="w-full text-white/60 hover:text-white text-sm transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
