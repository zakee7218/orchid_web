import { useState } from 'react';
import { ArrowLeft, CreditCard, Lock, Check, Loader2, Shield } from 'lucide-react';
import { useRestaurant } from '@/store/RestaurantContext';

export default function Payment() {
  const {
    cartTotal,
    deliveryInfo,
    setCurrentView,
    placeOrder,
  } = useRestaurant();

  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    }
    return v;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const deliveryFee = deliveryInfo.available ? deliveryInfo.fee : 0;
      await placeOrder('delivery', deliveryFee);
      setIsComplete(true);
      setTimeout(() => {
        setCurrentView('menu');
      }, 3000);
    } catch (error) {
      console.error('Payment failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="text-center animate-fade-in">
          <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-12 h-12 text-green-500" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Order Confirmed!</h2>
          <p className="text-white/60 mb-2">Thank you for your order.</p>
          <p className="text-white/60 mb-6">
            Your delicious food will be delivered soon!
          </p>
          <p className="text-white/40 text-sm">Redirecting to menu...</p>
        </div>
      </div>
    );
  }

  const total = cartTotal + (deliveryInfo.available ? deliveryInfo.fee : 0);

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Back Button */}
        <button
          onClick={() => setCurrentView('checkout')}
          className="flex items-center gap-2 text-white/60 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Checkout
        </button>

        {/* Progress */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
              <Check className="w-4 h-4 text-white" />
            </div>
            <span className="text-white/50 hidden sm:block">Delivery</span>
          </div>
          <div className="w-16 h-0.5 bg-red-600" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">2</span>
            </div>
            <span className="text-white font-medium hidden sm:block">Payment</span>
          </div>
          <div className="w-16 h-0.5 bg-white/20" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">
              <span className="text-white/50 text-sm font-medium">3</span>
            </div>
            <span className="text-white/50 hidden sm:block">Confirm</span>
          </div>
        </div>

        {/* Payment Form */}
        <div className="bg-[#171717] rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-2xl font-bold text-white mb-2">
            Payment Details
          </h2>
          <p className="text-white/50 mb-8">
            Complete your order by providing payment details
          </p>

          {/* Card Visualization */}
          <div className="relative h-56 mb-8 perspective-1000">
            <div
              className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
              style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
            >
              {/* Front of card */}
              <div className="absolute inset-0 backface-hidden">
                <div className="w-full h-full bg-gradient-to-br from-[#5b1a57] to-[#3d0f3a] rounded-2xl p-6 shadow-xl">
                  <div className="flex justify-between items-start mb-8">
                    <CreditCard className="w-10 h-10 text-white/80" />
                    <span className="text-white/60 text-sm">Credit Card</span>
                  </div>
                  <div className="text-white text-2xl font-mono tracking-wider mb-6">
                    {cardNumber || '•••• •••• •••• ••••'}
                  </div>
                  <div className="flex justify-between">
                    <div>
                      <p className="text-white/50 text-xs mb-1">Cardholder</p>
                      <p className="text-white font-medium uppercase">
                        {cardName || 'YOUR NAME'}
                      </p>
                    </div>
                    <div>
                      <p className="text-white/50 text-xs mb-1">Expires</p>
                      <p className="text-white font-medium">{expiry || 'MM/YY'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Back of card */}
              <div
                className="absolute inset-0 backface-hidden"
                style={{ transform: 'rotateY(180deg)' }}
              >
                <div className="w-full h-full bg-gradient-to-br from-[#4a1546] to-[#2a0b28] rounded-2xl p-6 shadow-xl">
                  <div className="w-full h-10 bg-black/50 mb-6" />
                  <div className="flex justify-end">
                    <div className="bg-white px-4 py-2 rounded">
                      <p className="text-black font-mono text-lg">{cvv || '•••'}</p>
                    </div>
                  </div>
                  <p className="text-white/50 text-xs mt-4 text-right">
                    CVV
                  </p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Card Number */}
            <div>
              <label className="block text-white/70 text-sm mb-2">
                Card Number <span className="text-[#5b1a57]">*</span>
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors font-mono"
              />
            </div>

            {/* Cardholder Name */}
            <div>
              <label className="block text-white/70 text-sm mb-2">
                Cardholder Name <span className="text-[#5b1a57]">*</span>
              </label>
              <input
                type="text"
                value={cardName}
                onChange={(e) => setCardName(e.target.value.toUpperCase())}
                placeholder="JOHN DOE"
                className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors uppercase"
              />
            </div>

            {/* Expiry and CVV */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/70 text-sm mb-2">
                  Expiry Date <span className="text-[#5b1a57]">*</span>
                </label>
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors font-mono"
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-2">
                  CVV <span className="text-[#5b1a57]">*</span>
                </label>
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  onFocus={() => setIsFlipped(true)}
                  onBlur={() => setIsFlipped(false)}
                  placeholder="123"
                  maxLength={3}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors font-mono"
                />
              </div>
            </div>

            {/* Security Badges */}
            <div className="flex items-center justify-center gap-4 py-4">
              <div className="flex items-center gap-2 text-white/40 text-sm">
                <Lock className="w-4 h-4" />
                <span>Secure Payment</span>
              </div>
              <div className="flex items-center gap-2 text-white/40 text-sm">
                <Shield className="w-4 h-4" />
                <span>SSL Encrypted</span>
              </div>
            </div>

            {/* Pay Button */}
            <button
              type="submit"
              disabled={
                isProcessing ||
                !cardNumber ||
                !cardName ||
                !expiry ||
                !cvv
              }
              className="w-full bg-[#5b1a57] hover:bg-[#3d0f3a] disabled:bg-white/10 disabled:text-white/30 text-white py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  Pay Rs. {total.toLocaleString()}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
