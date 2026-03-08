import { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingBag, Truck, CheckCircle2, X, Loader2, Hash } from 'lucide-react';
import { useRestaurant } from '@/store/RestaurantContext';

export default function Checkout() {
  const { cart, cartTotal, customerInfo, setCustomerInfo, placeOrder, setCurrentView, deliverySettings } = useRestaurant();

  const [orderType, setOrderType] = useState<'pickup' | 'delivery'>('delivery');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placed, setPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');

  // Scroll to top when checkout page opens
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const deliveryFee =
    orderType === 'delivery'
      ? (deliverySettings.charge_type === 'fixed'
        ? Number(deliverySettings.fixed_amount || 0)
        : Math.round((cartTotal * Number(deliverySettings.percentage || 0)) / 100))
      : 0;
  const total = cartTotal + deliveryFee;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!customerInfo.fullName.trim()) e.fullName = 'Full name is required';
    if (!customerInfo.phone.trim()) e.phone = 'Phone number is required';
    if (orderType === 'delivery' && !customerInfo.address.trim()) e.address = 'Delivery address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleOrder = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      const order = await placeOrder(orderType, deliveryFee);
      setOrderId(order.id);
      setPlaced(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Empty cart
  if (cart.length === 0 && !placed) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-12 h-12 text-white/30" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Your cart is empty</h2>
          <p className="text-white/50 mb-6">Add items to proceed with checkout</p>
          <button
            onClick={() => setCurrentView('menu')}
            className="bg-[#5b1a57] hover:bg-[#3d0f3a] text-white px-6 py-3 rounded-xl font-medium transition-colors"
          >
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  // Success screen
  if (placed) {
    const orderNumber = orderId.slice(-6).toUpperCase();
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          {/* Animated check */}
          <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce-in">
            <CheckCircle2 className="w-12 h-12 text-green-400" />
          </div>

          <h2 className="text-3xl font-bold text-white mb-2">Order Placed! 🎉</h2>

          {/* Order number highlight */}
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/30 rounded-xl px-5 py-3 mb-6">
            <Hash className="w-5 h-5 text-purple-400" />
            <span className="text-purple-400 font-mono font-bold text-2xl tracking-wider">{orderNumber}</span>
          </div>

          {/* Pickup message */}
          {orderType === 'pickup' && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 mb-6 text-left">
              <h3 className="font-semibold text-amber-400 mb-2 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                Pickup Instructions
              </h3>
              <div className="space-y-2 text-sm text-white/70">
                <p>Show your order number <strong className="text-purple-400 font-mono">#{orderNumber}</strong> at the counter to collect your food.</p>
                <p>Pay at the counter when you pick up your order.</p>
              </div>
            </div>
          )}

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6 text-left">
            <h3 className="font-semibold text-white mb-4">What happens next?</h3>
            <div className="space-y-3">
              {orderType === 'delivery' ? (
                <>
                  <div className="flex items-start gap-3 text-sm text-white/70">
                    <span className="text-purple-400 mt-0.5">●</span>
                    Our team will review your order and call you to confirm.
                  </div>
                  <div className="flex items-start gap-3 text-sm text-white/70">
                    <span className="text-purple-400 mt-0.5">●</span>
                    Your food will be delivered to {customerInfo.address || 'your address'}.
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-3 text-sm text-white/70">
                    <span className="text-purple-400 mt-0.5">●</span>
                    Your order will be ready at our restaurant shortly.
                  </div>
                  <div className="flex items-start gap-3 text-sm text-white/70">
                    <span className="text-purple-400 mt-0.5">●</span>
                    We'll call <strong className="text-white">{customerInfo.phone}</strong> when it's ready.
                  </div>
                </>
              )}
            </div>
          </div>

          <button
            onClick={() => setCurrentView('menu')}
            className="w-full bg-[#5b1a57] hover:bg-[#3d0f3a] text-white py-4 rounded-xl font-medium transition-all duration-300"
          >
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  // Main checkout form
  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-5xl">
        <button
          onClick={() => setCurrentView('menu')}
          className="flex items-center gap-2 text-white/60 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Menu
        </button>

        <h1 className="font-display text-3xl font-bold text-white mb-8">Complete Your Order</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Form */}
          <div className="lg:col-span-2 space-y-6">

            {/* Order Type Toggle */}
            <div className="bg-[#171717] rounded-2xl p-6">
              <h2 className="font-semibold text-white mb-4">How would you like to receive your order?</h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setOrderType('delivery')}
                  className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all duration-300 ${orderType === 'delivery'
                    ? 'border-[#5b1a57] bg-[#5b1a57]/10 text-white'
                    : 'border-white/10 text-white/50 hover:border-white/30'
                    }`}
                >
                  <Truck className="w-7 h-7" />
                  <div className="text-center">
                    <p className="font-semibold text-sm">Home Delivery</p>
                    <p className="text-xs mt-0.5 opacity-70">Delivered to your door <br />within the Badulla area only</p>
                  </div>
                  <span className="text-xs font-medium bg-white/10 px-2 py-0.5 rounded-full">
                    {deliveryFee === 0 ? 'Free' : `+ Rs. ${deliveryFee}`}
                  </span>
                </button>

                <button
                  onClick={() => setOrderType('pickup')}
                  className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all duration-300 ${orderType === 'pickup'
                    ? 'border-[#5b1a57] bg-[#5b1a57]/10 text-white'
                    : 'border-white/10 text-white/50 hover:border-white/30'
                    }`}
                >
                  <ShoppingBag className="w-7 h-7" />
                  <div className="text-center">
                    <p className="font-semibold text-sm">Pick Up at Shop</p>
                    <p className="text-xs mt-0.5 opacity-70">Collect from Orchid</p>
                  </div>
                  <span className="text-xs font-medium bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full">Free</span>
                </button>
              </div>
            </div>

            {/* Customer Details */}
            <div className="bg-[#171717] rounded-2xl p-6">
              <h2 className="font-semibold text-white mb-5">Your Details</h2>
              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-sm text-white/60 mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    value={customerInfo.fullName}
                    onChange={e => setCustomerInfo({ ...customerInfo, fullName: e.target.value })}
                    placeholder="Enter your full name"
                    className={`w-full bg-[#0a0a0a] border rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors ${errors.fullName ? 'border-red-500' : 'border-white/10'}`}
                  />
                  {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm text-white/60 mb-1.5">Phone Number *</label>
                  <input
                    type="tel"
                    value={customerInfo.phone}
                    onChange={e => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                    placeholder="+94 XX XXX XXXX"
                    className={`w-full bg-[#0a0a0a] border rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors ${errors.phone ? 'border-red-500' : 'border-white/10'}`}
                  />
                  {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                </div>

                {/* Address — only if delivery */}
                {orderType === 'delivery' && (
                  <div>
                    <label className="block text-sm text-white/60 mb-1.5">Delivery Address *</label>
                    <textarea
                      rows={3}
                      value={customerInfo.address}
                      onChange={e => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                      placeholder="Enter your complete delivery address in Badulla..."
                      className={`w-full bg-[#0a0a0a] border rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors resize-none ${errors.address ? 'border-red-500' : 'border-white/10'}`}
                    />
                    {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label className="block text-sm text-white/60 mb-1.5">Special Instructions <span className="text-white/30">(optional)</span></label>
                  <textarea
                    rows={2}
                    value={customerInfo.instructions}
                    onChange={e => setCustomerInfo({ ...customerInfo, instructions: e.target.value })}
                    placeholder="Any special requests..."
                    className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div>
            <div className="bg-[#171717] rounded-2xl p-6 sticky top-24">
              <h3 className="font-semibold text-white mb-5">Order Summary</h3>

              <div className="space-y-3 mb-5 max-h-60 overflow-y-auto hide-scrollbar">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-lg shrink-0 bg-black/30" onError={() => { }} />
                      <div className="min-w-0">
                        <p className="text-white text-sm font-medium truncate">{item.name}</p>
                        <p className="text-white/40 text-xs">x{item.quantity}</p>
                      </div>
                    </div>
                    <span className="text-white text-sm shrink-0">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-4 space-y-2 mb-5">
                <div className="flex justify-between text-white/60 text-sm">
                  <span>Subtotal</span>
                  <span>Rs. {cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-white/60 text-sm">
                  <span>{orderType === 'delivery' ? 'Delivery Fee' : 'Pick Up'}</span>
                  <span className={deliveryFee === 0 ? 'text-green-400' : ''}>
                    {deliveryFee === 0 ? 'Free' : `Rs. ${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span className="text-purple-400">Rs. {total.toLocaleString()}</span>
                </div>
              </div>

              <button
                onClick={handleOrder}
                disabled={loading}
                className="w-full bg-[#5b1a57] hover:bg-[#3d0f3a] disabled:opacity-50 text-white py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#5b1a57]/30"
              >
                {loading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" />Placing Order...</>
                ) : (
                  <>Place Order</>
                )}
              </button>

              <p className="text-white/30 text-xs text-center mt-3">
                {orderType === 'pickup' ? '🏪 Pay at the counter when you pick up' : '💳 Pay on delivery'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
