import { useState, useEffect } from 'react';
import { X, Sparkles, Truck, PartyPopper } from 'lucide-react';
import { useRestaurant } from '@/store/RestaurantContext';

const iconMap = {
  offer: PartyPopper,
  info: Truck,
  alert: Sparkles,
};

export default function AnnouncementBar() {
  const { notices, showAnnouncement, setShowAnnouncement } = useRestaurant();
  const [currentIndex, setCurrentIndex] = useState(0);

  const activeNotices = notices.filter((n) => n.active);

  useEffect(() => {
    if (activeNotices.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeNotices.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [activeNotices.length]);

  if (!showAnnouncement || activeNotices.length === 0) return null;

  const currentNotice = activeNotices[currentIndex];
  const Icon = iconMap[currentNotice.type] || Sparkles;

  return (
    <div className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-r from-[#3d0f3a] via-[#5b1a57] to-[#3d0f3a] text-white">
      <div className="relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />

        <div className="container mx-auto px-4 py-2.5">
          <div className="flex items-center justify-center gap-3">
            <Icon className="w-4 h-4 animate-pulse" />
            <span
              key={currentNotice.id}
              className="text-sm font-medium animate-fade-in text-center"
            >
              {currentNotice.message}
            </span>

            {/* Dots indicator for multiple notices */}
            {activeNotices.length > 1 && (
              <div className="flex gap-1 ml-2">
                {activeNotices.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-white w-3' : 'bg-white/40'
                      }`}
                  />
                ))}
              </div>
            )}

            <button
              onClick={() => setShowAnnouncement(false)}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
