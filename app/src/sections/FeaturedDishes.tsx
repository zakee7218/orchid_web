import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useRestaurant } from '@/store/RestaurantContext';

gsap.registerPlugin(ScrollTrigger);

export default function FeaturedDishes() {
  const { menuItems, addToCart } = useRestaurant();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const featuredItems = menuItems.filter((item) => item.popular).slice(0, 5);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.8,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const navigate = (direction: 'prev' | 'next') => {
    if (isAnimating) return;
    setIsAnimating(true);

    const newIndex =
      direction === 'next'
        ? (currentIndex + 1) % featuredItems.length
        : (currentIndex - 1 + featuredItems.length) % featuredItems.length;

    // Animate out
    gsap.to(cardRef.current, {
      opacity: 0,
      x: direction === 'next' ? -100 : 100,
      rotateY: direction === 'next' ? -30 : 30,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        setCurrentIndex(newIndex);
        // Animate in
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, x: direction === 'next' ? 100 : -100, rotateY: direction === 'next' ? 30 : -30 },
          {
            opacity: 1,
            x: 0,
            rotateY: 0,
            duration: 0.4,
            ease: 'power2.out',
            onComplete: () => setIsAnimating(false),
          }
        );
      },
    });
  };

  const currentItem = featuredItems[currentIndex];

  if (featuredItems.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="py-20 md:py-32 bg-[#0a0a0a] relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#5b1a57]/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-[#5b1a57] text-sm font-medium tracking-widest uppercase mb-4">
            Chef's Specials
          </span>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Featured <span className="text-gradient">Dishes</span>
          </h2>
        </div>

        {/* Carousel */}
        <div className="relative max-w-5xl mx-auto">
          {/* Navigation Buttons */}
          <button
            onClick={() => navigate('prev')}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-16 z-20 w-12 h-12 bg-white/5 hover:bg-[#5b1a57] rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={() => navigate('next')}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-16 z-20 w-12 h-12 bg-white/5 hover:bg-[#5b1a57] rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Card */}
          <div
            ref={cardRef}
            className="bg-[#171717] rounded-3xl overflow-hidden shadow-2xl perspective-1000"
          >
            <div className="grid md:grid-cols-2 gap-0">
              {/* Image */}
              <div className="relative h-64 md:h-auto bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] flex items-center justify-center p-8">
                <div className="absolute inset-0 bg-[#5b1a57]/5" />
                <img
                  src={currentItem.image}
                  alt={currentItem.name}
                  className="relative z-10 max-h-64 md:max-h-80 object-contain drop-shadow-2xl animate-float"
                />
              </div>

              {/* Content */}
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <span className="inline-block text-red-500 text-sm font-medium tracking-wider uppercase mb-3">
                  {currentItem.category}
                </span>
                <h3 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
                  {currentItem.name}
                </h3>
                <p className="text-white/60 text-lg mb-6 leading-relaxed">
                  {currentItem.description}
                </p>

                <div className="flex items-center justify-between mb-8">
                  <div>
                    <span className="text-white/40 text-sm">Price</span>
                    <div className="font-display text-3xl font-bold text-[#5b1a57]">
                      Rs. {currentItem.price.toLocaleString()}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => addToCart(currentItem)}
                  className="group bg-[#5b1a57] hover:bg-[#3d0f3a] text-white px-8 py-4 rounded-xl font-medium transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#5b1a57]/30 flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-8">
            {featuredItems.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (idx !== currentIndex && !isAnimating) {
                    const direction = idx > currentIndex ? 'next' : 'prev';
                    navigate(direction);
                  }
                }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? 'w-8 bg-red-500'
                    : 'w-2 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
