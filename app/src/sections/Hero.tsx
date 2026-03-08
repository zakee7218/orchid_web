import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const floatingImagesRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // ===== Title entrance animation (keep only entrance) =====
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 100, rotateX: -45 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 1.2,
          ease: 'power4.out',
          delay: 0.3,
        }
      );

      // Subtitle animation
      gsap.fromTo(
        subtitleRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.6,
        }
      );

      // CTA buttons animation
      gsap.fromTo(
        ctaRef.current?.children || [],
        { opacity: 0, y: 30, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'back.out(1.7)',
          delay: 0.8,
        }
      );

      // Floating images animation
      gsap.fromTo(
        floatingImagesRef.current?.children || [],
        { opacity: 0, y: 100, rotate: -15 },
        {
          opacity: 1,
          y: 0,
          rotate: 0,
          duration: 1,
          stagger: 0.2,
          ease: 'power3.out',
          delay: 0.5,
        }
      );

      // Stats animation
      gsap.fromTo(
        statsRef.current?.children || [],
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power3.out',
          delay: 1,
        }
      );

      // ===== Removed title scroll parallax =====
    }, sectionRef);

    return () => ctx.revert();
  }, []);


  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-36 md:pt-48"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/hero-bg.jpg"
          alt="Orchid Restaurant Interior"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-transparent to-[#0a0a0a]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-transparent to-[#0a0a0a]/80" />
      </div>

      {/* Floating Food Images */}
      <div ref={floatingImagesRef} className="absolute inset-0 z-10 pointer-events-none">
        <div className="absolute top-[15%] right-[5%] w-32 md:w-48 animate-float">
          <img
            src="/images/dish-curry.png"
            alt="Chicken Curry"
            className="w-full drop-shadow-2xl"
          />
        </div>
        <div className="absolute top-[50%] right-[10%] w-28 md:w-40 animate-float-delayed">
          <img
            src="/images/dish-dessert.png"
            alt="Dessert"
            className="w-full drop-shadow-2xl"
          />
        </div>
        <div className="absolute bottom-[20%] right-[3%] w-24 md:w-36 animate-float">
          <img
            src="/images/dish-tempura.png"
            alt="Prawn Tempura"
            className="w-full drop-shadow-2xl"
          />
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative z-20">
        <div className="max-w-3xl">
          {/* Title */}
          <h1
            ref={titleRef}
            className="font-display text-5xl md:text-7xl lg:text-8xl font-bold leading-tight md:leading-tight mb-16 md:mb-20 perspective-1000"
          >
            <span className="block text-white">Experience</span>
            <span className="block text-gradient">Culinary</span>
            <span className="block text-white">Excellence</span>
          </h1>

          {/* Subtitle */}
          <p
            ref={subtitleRef}
            className="text-lg md:text-xl text-white/70 max-w-xl mb-8 leading-relaxed"
          >
            Where authentic Sri Lankan flavors meet international cuisine.
            Fresh ingredients, masterful preparation, unforgettable dining in the heart of Badulla.
          </p>

          {/* CTA Buttons */}
          <div ref={ctaRef} className="flex flex-wrap gap-4 mb-12">
            <button
              onClick={() => {
                const fullMenu = document.querySelector('#full-menu');
                if (fullMenu) fullMenu.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group bg-[#5b1a57] hover:bg-[#3d0f3a] text-white px-8 py-4 rounded-xl font-medium text-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#5b1a57]/30 flex items-center gap-2"
            >
              Order Now
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </button>

          </div>

          {/* Stats */}
          <div ref={statsRef} className="flex flex-wrap gap-8 md:gap-12">
            {[
              { value: '15+', label: 'Years Experience' },
              { value: '50+', label: 'Delicious Dishes' },
              { value: '10K+', label: 'Happy Customers' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-3xl md:text-4xl font-bold text-[#5b1a57]">
                  {stat.value}
                </div>
                <div className="text-sm text-white/60 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent z-20" />
    </section>
  );
}