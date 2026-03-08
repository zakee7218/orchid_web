import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    id: '1',
    name: 'Sarah Perera',
    location: 'Badulla',
    rating: 5,
    text: 'The best biryani I\'ve ever had! Authentic flavors, generous portions, and the delivery was incredibly fast. Orchid has become our go-to restaurant for family dinners.',
    avatar: '/images/avatar-1.jpg',
  },
  {
    id: '2',
    name: 'Rajith Fernando',
    location: 'Badulla',
    rating: 5,
    text: 'Fast delivery and food arrived hot. The seafood platter was absolutely divine - fresh prawns perfectly grilled. Highly recommend for anyone craving quality Sri Lankan cuisine.',
    avatar: '/images/avatar-2.jpg',
  },
  {
    id: '3',
    name: 'Amara Silva',
    location: 'Bandarawela',
    rating: 5,
    text: 'Amazing seafood selection. The prawns are always fresh and perfectly cooked. Their attention to quality and flavor is unmatched in the region.',
    avatar: '/images/avatar-3.jpg',
  },
];

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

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

  // Auto-rotate
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentIndex((prev) =>
      direction === 'next'
        ? (prev + 1) % testimonials.length
        : (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  const currentTestimonial = testimonials[currentIndex];

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="py-20 md:py-32 bg-[#0a0a0a] relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#5b1a57]/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-[#5b1a57] text-sm font-medium tracking-widest uppercase mb-4">
            Testimonials
          </span>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            What Our <span className="text-gradient">Customers</span> Say
          </h2>
        </div>

        {/* Testimonial Card */}
        <div className="max-w-4xl mx-auto">
          <div
            ref={cardRef}
            className="bg-[#171717] rounded-3xl p-8 md:p-12 relative"
          >
            {/* Quote Icon */}
            <div className="absolute top-8 right-8 w-16 h-16 bg-[#5b1a57]/10 rounded-full flex items-center justify-center">
              <Quote className="w-8 h-8 text-[#5b1a57]" />
            </div>

            {/* Content */}
            <div className="text-center">
              {/* Stars */}
              <div className="flex justify-center gap-1 mb-6">
                {[...Array(currentTestimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-6 h-6 text-amber-500 fill-amber-500"
                  />
                ))}
              </div>

              {/* Quote */}
              <p className="text-xl md:text-2xl text-white/90 leading-relaxed mb-8 font-accent italic">
                "{currentTestimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center justify-center gap-4">
                <img
                  src={currentTestimonial.avatar}
                  alt={currentTestimonial.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#5b1a57]"
                />
                <div className="text-left">
                  <h4 className="font-display text-lg font-bold text-white">
                    {currentTestimonial.name}
                  </h4>
                  <p className="text-white/50 text-sm">{currentTestimonial.location}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={() => navigate('prev')}
              className="w-12 h-12 bg-white/5 hover:bg-red-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Dots */}
            <div className="flex gap-2">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === currentIndex
                      ? 'w-8 bg-red-500'
                      : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() => navigate('next')}
              className="w-12 h-12 bg-white/5 hover:bg-red-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
